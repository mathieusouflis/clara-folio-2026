import { revalidatePath } from 'next/cache'
import type { CollectionConfig } from 'payload'
import type { Category } from '@/payload-types'
import { slugify, uniqueSlug } from '@/lib/slug'
import { syncSlugRedirects } from '@/lib/syncSlugRedirects'

function relatedIds(items: Category['relatedProjects']) {
  return (items ?? []).map((item) => (typeof item === 'number' ? item : item.id))
}

export const Categories: CollectionConfig<'categories'> = {
  slug: 'categories',
  admin: {
    useAsTitle: 'categoryName',
    group: 'Projects',
  },
  access: {
    read: () => true,
  },

  hooks: {
    beforeValidate: [
      async ({ data, req, operation, originalDoc }) => {
        if (!data) return data
        if (!data.slug && data.categoryName) {
          const base = slugify(data.categoryName)
          data.slug = await uniqueSlug(
            req.payload,
            'categories',
            base,
            operation === 'update' ? originalDoc?.id : undefined,
            req,
          )
        } else if (data.slug) {
          data.slug = slugify(data.slug)
        }
        return data
      },
    ],
    beforeChange: [
      ({ data }) => {
        if ('relatedProjects' in data) {
          data.projectCount = Array.isArray(data.relatedProjects) ? data.relatedProjects.length : 0
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, req, operation, previousDoc }) => {
        if (
          operation === 'update' &&
          previousDoc?.slug &&
          doc.slug &&
          previousDoc.slug !== doc.slug
        ) {
          await syncSlugRedirects(req, 'category', previousDoc.slug, doc.slug)
        }
      },
      async ({ doc, req, operation, previousDoc, context }) => {
        if (req.payloadAPI !== 'local') revalidatePath('/(frontend)/[locale]', 'layout')
        if (context.skipBidirectionalSync) return doc
        const current = new Set(relatedIds(doc.relatedProjects))
        const previous = new Set(
          operation === 'update' ? relatedIds(previousDoc?.relatedProjects) : [],
        )
        for (const id of new Set([...current, ...previous])) {
          if (current.has(id) === previous.has(id)) continue
          const project = await req.payload.findByID({ collection: 'projects', id, depth: 0, req })
          const categories = new Set(
            (project.relatedCategories ?? []).map((c) => (typeof c === 'number' ? c : c.id)),
          )
          if (current.has(id)) categories.add(doc.id)
          else categories.delete(doc.id)
          await req.payload.update({
            collection: 'projects',
            id,
            req,
            depth: 0,
            data: { relatedCategories: [...categories] },
            context: { skipTrigger: true },
          })
        }
        return doc
      },
    ],
  },

  fields: [
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        components: {
          Field: '@/components/admin/SlugField',
        },
      },
    },
    {
      name: 'priority',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'categoryName',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'relatedProjects',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
    },
    {
      name: 'showcasedProjects',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
      filterOptions: ({ data }) => {
        return {
          id: {
            in: data?.relatedProjects || [],
          },
        }
      },
    },
    {
      name: 'projectCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
      },
    },
  ],
}
