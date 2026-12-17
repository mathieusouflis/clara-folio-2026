'use client'

import { useState } from 'react'
import { BlurImage } from '@/components/ui/blur-image'
import { Grid, GridItem } from '@/components/layout/grid'
import { AnimatedSection } from '@/components/ui/animated-section'
import type { Project } from '@/payload-types'

export const ProjectSection = ({
  content,
}: {
  content: NonNullable<Project['content']>[number]
}) => {
  const contentImages =
    content?.images && typeof content.images === 'object'
      ? content.images.filter((i) => typeof i !== 'number').filter((i) => i.url)
      : []

  const [selectedId, setSelectedId] = useState<number>()
  const currentImage = contentImages.find((image) => image.id === selectedId) ?? contentImages[0]

  return (
    <Grid key={content.id} as="section" id={content.id ?? ''}>
      <GridItem
        span={'full'}
        className="px-(--grid-margin) py-12 md:py-32 flex flex-col justify-between md:min-h-screen md:col-span-6!"
      >
        <Grid columns={6} withGap={false} withMargins={false}>
          <GridItem span={'full'} className="flex flex-col gap-12 md:col-start-2!">
            <AnimatedSection y={20} duration={0.8} start="top 90%">
              <h2 className="opacity-60 text-white font-bold text-5xl wrap-anywhere">
                {content.title}
              </h2>
              <div className="flex flex-col gap-4 mt-12">
                {Array.isArray(content.contentDescription) &&
                  content.contentDescription.map((item) => (
                    <p
                      key={item.id}
                      className="opacity-80 font-medium text-white text-5 whitespace-pre-line"
                    >
                      {item.text}
                    </p>
                  ))}
              </div>
            </AnimatedSection>
          </GridItem>
        </Grid>
      </GridItem>
      <GridItem
        span={'full'}
        className="relative flex flex-col gap-2 justify-start pt-8 pb-16 items-center px-[calc(2*var(--grid-margin))] md:pt-32 md:pb-20 md:min-h-screen w-full md:col-span-6!"
      >
        <AnimatedSection
          y={16}
          duration={0.9}
          delay={0.1}
          start="top 90%"
          className="max-w-full flex items-center"
        >
          {currentImage && (
            <BlurImage
              key={'header-' + currentImage.id}
              src={currentImage.url ?? ''}
              alt={currentImage.alt}
              width={currentImage.width || 1920}
              height={currentImage.height || 1080}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="w-auto h-auto max-h-[60svh] object-contain"
            />
          )}
        </AnimatedSection>
        <div className="flex flex-row gap-2 min-h-fit max-w-full overflow-x-auto no-scrollbar">
          {contentImages.length > 1 &&
            contentImages.map((image) => (
              <button
                type="button"
                className="shrink-0"
                key={image.id}
                aria-pressed={currentImage?.id === image.id}
                onClick={() => setSelectedId(image.id)}
              >
                <BlurImage
                  src={image.url ?? ''}
                  alt={image.alt}
                  width={image.width || 1920}
                  height={image.height || 1080}
                  sizes="120px"
                  className="size-30 object-cover"
                />
              </button>
            ))}
        </div>
      </GridItem>
    </Grid>
  )
}
