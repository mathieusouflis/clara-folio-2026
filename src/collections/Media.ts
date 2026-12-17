import { revalidatePath } from 'next/cache'
import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'caption',
      type: 'text',
      admin: {
        description:
          'Optional descriptive caption shown near the image and used in image SEO (schema.org ImageObject).',
      },
    },
  ],
  hooks: {
    afterChange: [
      ({ req, doc }) => {
        if (req.payloadAPI !== 'local') revalidatePath('/(frontend)/[locale]', 'layout')
        return doc
      },
    ],
    afterDelete: [
      ({ req, doc }) => {
        if (req.payloadAPI !== 'local') revalidatePath('/(frontend)/[locale]', 'layout')
        return doc
      },
    ],
  },
  upload: {
    // Let Payload name the actual Sharp output. Editing alt text must never rename an existing object.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/tiff', 'image/avif'],
    resizeOptions: {
      width: 2000,
      height: 2000,
      fit: 'inside',
      withoutEnlargement: true,
    },
    formatOptions: {
      format: 'webp',
      options: {
        quality: 82,
      },
    },
  },
}
