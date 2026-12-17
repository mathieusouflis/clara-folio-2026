import { BlurImage } from '@/components/ui/blur-image'
import type { Project } from '@/payload-types'

export default function InfiniteScrollColumn({
  projects,
  speed,
  offset,
}: {
  projects: Project[]
  speed: number
  offset: number
}) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Two equal halves let the CSS loop wrap without measuring or resetting on resize. */}
      <div
        className="gallery-track"
        style={{ animationDuration: `${speed}s`, animationDelay: `-${offset * speed}s` }}
      >
        {[...projects, ...projects].map((project, index) => {
          const image = project.image
          if (!image || typeof image === 'number' || !image.url) return null
          return (
            <div key={index} className="pb-[45svh]">
              <div className="relative aspect-3/4 overflow-hidden bg-neutral-100">
                <BlurImage
                  src={image.url}
                  alt=""
                  fill
                  className="object-cover brightness-75"
                  sizes="(max-width: 639px) 50vw, (max-width: 1023px) 25vw, 17vw"
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
