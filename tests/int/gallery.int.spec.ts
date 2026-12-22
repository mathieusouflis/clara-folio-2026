import { describe, expect, it } from 'vitest'
import { groupCovers } from '@/features/home/gallery'

describe('homepage gallery', () => {
  it.each([2, 4, 6])('includes all covers across %i visible columns', (columns) => {
    const images = Array.from({ length: 127 }, (_, index) => `/${index}.webp`)
    const groups = groupCovers(images, columns)
    expect(groups).toHaveLength(columns)
    expect(groups.flat().sort()).toEqual([...images].sort())
  })

  it('only repeats short selections when needed to fill the tracks', () => {
    expect(groupCovers([], 2)).toEqual([])
    expect(groupCovers(['/a.webp'], 6)).toEqual(Array(6).fill(Array(4).fill('/a.webp')))
  })
})
