import { randomUUID } from 'node:crypto'
import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { describe, it, beforeAll, afterAll, afterEach, vi, expect } from 'vitest'

let payload: Payload

describe('API', () => {
  beforeAll(async () => {
    const db = new URL(process.env.DATABASE_URL || '')
    if (
      !['localhost', '127.0.0.1', '[::1]'].includes(db.hostname) ||
      !db.pathname.endsWith('_test')
    ) {
      throw new Error('Use an isolated local database ending in _test for integration tests.')
    }
    const payloadConfig = await config
    payload = await getPayload({ config: payloadConfig })
  })

  it('fetches users', async () => {
    const users = await payload.find({
      collection: 'users',
    })
    expect(users).toBeDefined()
  })

  afterAll(async () => {
    await payload?.destroy()
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('only translates changed copy in each direction and preserves it on failure', async () => {
    vi.stubEnv('DEEPL_API_KEY', 'test')
    const requests: { text: string[]; source_lang: string; target_lang: string }[] = []
    const fetchTranslation = vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body))
      requests.push(body)
      return Response.json({
        translations: body.text.map((text: string) => ({ text: body.target_lang + ' ' + text })),
      })
    })
    vi.stubGlobal('fetch', fetchTranslation)
    const project = await payload.create({
      collection: 'projects',
      locale: 'en',
      data: {
        name: 'New project',
        slug: randomUUID(),
        description: 'Intro',
        content: [{ title: 'First', contentDescription: [{ text: 'Copy' }] }],
      },
    })
    const id = project.id
    try {
      const french = await payload.findByID({
        collection: 'projects',
        id,
        locale: 'fr',
        fallbackLocale: false,
      })
      expect(french.content?.[0].title).toBe('FR First')
      await payload.update({
        collection: 'projects',
        id,
        locale: 'en',
        data: { releaseDate: new Date().toISOString() },
      })
      expect(requests).toHaveLength(1)
      await payload.update({
        collection: 'projects',
        id,
        locale: 'fr',
        data: {
          content: french.content?.map((row) => ({ ...row, title: 'Manuel' })),
        },
      })
      expect(requests[1]).toEqual({ source_lang: 'FR', target_lang: 'EN-US', text: ['Manuel'] })
      const english = await payload.findByID({
        collection: 'projects',
        id,
        locale: 'en',
        fallbackLocale: false,
      })
      expect(english.content?.[0]).toMatchObject({
        title: 'EN-US Manuel',
        contentDescription: [{ text: 'Copy' }],
      })
      fetchTranslation.mockResolvedValueOnce(new Response(null, { status: 503 }))
      await payload.update({
        collection: 'projects',
        id,
        locale: 'en',
        data: { description: 'Changed' },
      })
      expect(
        (
          await payload.findByID({
            collection: 'projects',
            id,
            locale: 'fr',
            fallbackLocale: false,
          })
        ).description,
      ).toBe('FR Intro')
    } finally {
      await payload.delete({ collection: 'projects', id })
    }
  })

  it('maintains slug history and removes deleted projects from both category lists', async () => {
    vi.stubEnv('DEEPL_API_KEY', '')
    const slug = randomUUID()
    const { id } = await payload.create({ collection: 'projects', data: { name: 'Project', slug } })
    const category = await payload.create({
      collection: 'categories',
      data: { categoryName: 'Example', slug, relatedProjects: [id], showcasedProjects: [id] },
    })
    try {
      for (const suffix of ['-new', '-latest']) {
        await payload.update({ collection: 'projects', id, data: { slug: slug + suffix } })
      }
      const history = await payload.find({
        collection: 'redirects',
        where: { from: { equals: slug } },
      })
      expect(history.docs[0]?.to).toBe(slug + '-latest')
      await payload.delete({ collection: 'projects', id })
      const updated = await payload.findByID({
        collection: 'categories',
        id: category.id,
        depth: 0,
      })
      expect(updated).toMatchObject({ relatedProjects: [], showcasedProjects: [], projectCount: 0 })
    } finally {
      await payload.delete({ collection: 'categories', id: category.id })
      await payload.delete({
        collection: 'redirects',
        where: { from: { in: [slug, slug + '-new'] } },
      })
      await payload.delete({ collection: 'projects', where: { id: { equals: id } } })
    }
  })
})
