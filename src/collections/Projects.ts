import { revalidatePath } from 'next/cache'
import type { CollectionConfig } from 'payload'
import { translateProject } from '@/hooks/translateProject'
import { slugify, uniqueSlug } from '@/lib/slug'
import { syncSlugRedirects } from '@/lib/syncSlugRedirects'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'name',
    group: 'Projects',
    groupBy: true,
  },
  access: {
    read: () => true,
  },

  hooks: {
    beforeValidate: [
      async ({ data, req, operation, originalDoc }) => {
        if (!data) return data
        if (!data.slug && data.name) {
          const base = slugify(data.name)
          data.slug = await uniqueSlug(
            req.payload,
            'projects',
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
    beforeDelete: [
      async ({ req, id }) => {
        const project = await req.payload.findByID({ collection: 'projects', id, req, depth: 0 })
        for (const relation of project.relatedCategories ?? []) {
          const categoryId = typeof relation === 'number' ? relation : relation.id
          const category = await req.payload.findByID({
            collection: 'categories',
            id: categoryId,
            req,
            depth: 0,
          })
          const keepOthers = (items: typeof category.relatedProjects) =>
            (items ?? [])
              .map((item) => (typeof item === 'number' ? item : item.id))
              .filter((item) => item !== id)
          await req.payload.update({
            collection: 'categories',
            id: categoryId,
            req,
            data: {
              relatedProjects: keepOthers(category.relatedProjects),
              showcasedProjects: keepOthers(category.showcasedProjects),
            },
            context: { skipBidirectionalSync: true },
          })
        }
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
          await syncSlugRedirects(req, 'project', previousDoc.slug, doc.slug)
        }
      },
      translateProject,
      ({ req, doc }) => {
        if (req.payloadAPI !== 'local') revalidatePath('/(frontend)/[locale]', 'layout')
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
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'releaseDate',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'content',
      type: 'array',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'contentDescription',
          type: 'array',
          required: true,
          fields: [
            {
              name: 'text',
              type: 'textarea',
              required: true,
              localized: true,
            },
          ],
        },
        {
          name: 'images',
          type: 'upload',
          relationTo: 'media',
          hasMany: true,
        },
      ],
    },
    {
      name: 'relatedCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
  ],
}
