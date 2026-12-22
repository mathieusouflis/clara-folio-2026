import { useEffect, useRef } from 'react'
import { BlurImage } from '@/components/ui/blur-image'

export default function InfiniteScrollColumn({
  images,
  speed,
  offset,
}: {
  images: string[]
  speed: number
  offset: number
}) {
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const frames = track.current?.querySelectorAll('img')
    if (!frames) return
    let cancelled = false
    // Native lazy loading handles visible frames first. Load the rest one pair
    // at a time, including the loop copies that never enter the viewport.
    async function loadTrack(frames: NodeListOf<HTMLImageElement>) {
      const halfway = frames.length / 2
      for (let i = 0; i < halfway && !cancelled; i++) {
        const pair = [frames[i], frames[i + halfway]]
        await Promise.all(
          pair.map(async (image) => {
            image.loading = 'eager'
            // A broken cover must not block later frames.
            await image.decode().catch(() => undefined)
          }),
        )
      }
    }
    void loadTrack(frames)
    return () => {
      cancelled = true
    }
  }, [images])

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        ref={track}
        className="gallery-track"
        style={{ animationDuration: `${speed}s`, animationDelay: `-${offset * speed}s` }}
      >
        {[...images, ...images].map((src, index) => (
          <div key={index} className="pb-[45svh]">
            <div className="relative aspect-3/4 overflow-hidden">
              <BlurImage
                src={src}
                alt=""
                fill
                className="object-cover brightness-75"
                sizes="(max-width: 639px) 50vw, (max-width: 1023px) 25vw, 17vw"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
