export function groupCovers(images: string[], columns: number) {
  if (!images.length) return []
  // Pad short lists for a seamless loop. Every showcased cover belongs to a visible column.
  const length = Math.max(4 * columns, images.length)
  const groups = Array.from({ length: columns }, (): string[] => [])
  for (let i = 0; i < length; i++) {
    groups[i % columns].push(images[i % images.length])
  }

  return groups
}
