import type { CollectionAfterChangeHook } from 'payload'
import type { Project } from '@/payload-types'
import { translateTexts } from '@/lib/deepl/translate'

// Array row IDs stay stable when editors rearrange sections.
function fields(project?: Project) {
  const values = new Map<string, string>()
  if (!project) return values
  values.set('name', project.name)
  values.set('description', project.description ?? '')
  for (const section of project.content ?? []) {
    values.set('title:' + section.id, section.title)
    for (const row of section.contentDescription ?? []) values.set('text:' + row.id, row.text)
  }
  return values
}

export const translateProject: CollectionAfterChangeHook<Project> = async ({
  doc,
  previousDoc,
  req,
  context,
  operation,
}) => {
  const locale = req.locale ?? 'en'
  if (context.skipTrigger || !process.env.DEEPL_API_KEY || (locale !== 'en' && locale !== 'fr'))
    return doc
  const previous = fields(operation === 'update' ? previousDoc : undefined)
  const target = locale === 'en' ? 'fr' : 'en'
  const changes = [...fields(doc)].filter(([key, text]) => text !== (previous.get(key) ?? ''))
  if (!changes.length) return doc

  let translated: string[]
  try {
    translated = await translateTexts(
      changes.map(([, text]) => text),
      target === 'fr' ? 'FR' : 'EN-US',
      locale.toUpperCase(),
    )
  } catch (error) {
    req.payload.logger.warn(
      { err: error, project: doc.id },
      'Translation failed, keeping existing translations',
    )
    return doc
  }
  const values = new Map(changes.map(([key], i) => [key, translated[i]]))
  const data: Partial<Project> = {}
  if (values.has('name')) data.name = values.get('name')
  if (values.has('description')) data.description = values.get('description')
  if (changes.some(([key]) => key.includes(':'))) {
    // Payload writes arrays as a whole. Merge into the target locale to keep manual edits.
    const current = await req.payload.findByID({
      req,
      collection: 'projects',
      id: doc.id,
      depth: 0,
      locale: target,
      fallbackLocale: false,
    })
    data.content = current.content?.map((section) => ({
      ...section,
      title: values.get('title:' + section.id) ?? section.title,
      contentDescription: (section.contentDescription ?? []).map((row) => ({
        ...row,
        text: values.get('text:' + row.id) ?? row.text,
      })),
    }))
  }
  await req.payload.update({
    req,
    collection: 'projects',
    id: doc.id,
    locale: target,
    data,
    context: { ...context, skipTrigger: true },
  })
  return doc
}
