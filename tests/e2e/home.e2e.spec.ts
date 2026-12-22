import { expect, test, type Locator } from '@playwright/test'

test('loads the homepage without browser errors', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))

  const response = await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' })

  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle('Clara Baptista — Graphic Designer Paris')
  const main = page.getByRole('main')
  await expect(main).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Portfolio', exact: true })).toBeVisible()

  if (process.env.PLAYWRIGHT_USE_PRODUCTION === 'true') {
    const tracks = main.locator('.gallery-track:visible')
    await expect(tracks).toHaveCount(6)
    // The animation starts halfway through the list.
    await expect
      .poll(() =>
        tracks.evaluateAll((columns) =>
          columns.every((column) =>
            Array.from(column.querySelectorAll('img')).some((image) => {
              const rect = image.getBoundingClientRect()
              return (
                rect.bottom > 0 &&
                rect.top < innerHeight &&
                image.naturalWidth > 0 &&
                getComputedStyle(image).opacity === '1' &&
                !image.parentElement?.querySelector('.blur-image-skeleton')
              )
            }),
          ),
        ),
      )
      .toBe(true)
  }

  expect(pageErrors).toEqual([])
})

test('the page curtain covers and reveals internal navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('http://localhost:3000/')
  await expect(page.locator('html')).toHaveClass(/lenis/)
  const curtain = page.locator('[data-page-transition]')
  const height = () => curtain.evaluate((element) => element.getBoundingClientRect().height)
  await expect.poll(height).toBe(0)
  await page.getByRole('link', { name: 'Clara Baptista — Home' }).click()
  await expect(curtain).toHaveCSS('pointer-events', 'none')
  await page.getByRole('link', { name: 'ENTER' }).click()
  await expect.poll(height, { intervals: [40] }).toBeGreaterThan(300)
  await expect(page).toHaveURL('http://localhost:3000/categories')
  await expect.poll(height).toBe(0)
})

test('same-page navigation and the mobile menu remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 })
  await page.goto('http://localhost:3000/')
  await page.getByRole('link', { name: 'Clara Baptista — Home' }).click()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveURL('http://localhost:3000/categories')
  await page.getByRole('link', { name: 'Switch to Français' }).click()
  await expect(page).toHaveURL('http://localhost:3000/fr/categories')
  await page.getByRole('link', { name: 'Switch to English' }).click()
  await expect(page).toHaveURL('http://localhost:3000/categories')
})

test.describe('production gallery', () => {
  test.skip(
    process.env.PLAYWRIGHT_USE_PRODUCTION !== 'true',
    'Requires the production test fixture',
  )

  const breakpoints = [
    [375, 2],
    [800, 4],
    [1280, 6],
  ]

  function covers(tracks: Locator) {
    return tracks
      .locator('img')
      .evaluateAll((images) =>
        Array.from(new Set(images.map((image) => image.getAttribute('src')))).sort(),
      )
  }

  async function expectLoaded(tracks: Locator) {
    await expect(tracks.locator('.blur-image-skeleton')).toHaveCount(0)
    await expect
      .poll(() =>
        tracks
          .locator('img')
          .evaluateAll((images) =>
            images.every(
              (image) =>
                image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0,
            ),
          ),
      )
      .toBe(true)
  }

  test('keeps the background transparent while images load', async ({ page }) => {
    let release!: () => void
    const blocked = new Promise<void>((resolve) => {
      release = resolve
    })
    await page.route('**/_next/image**', async (route) => {
      await blocked
      await route.continue()
    })
    try {
      for (const [path, selector] of [
        ['/', '.gallery-track'],
        ['/categories/homepage-smoke-category', 'a[href^="/projects/"]'],
        ['/projects/homepage-smoke-project', 'main'],
      ]) {
        await page.goto('http://localhost:3000' + path, { waitUntil: 'domcontentloaded' })
        const loader = page.locator(selector).locator('.blur-image-skeleton:visible').first()
        await expect(loader).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
        await expect(loader.locator('..')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
        if (path === '/') {
          await expect(loader.locator('../..')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
        }
      }
    } finally {
      release()
    }
    await expect(page.locator('.blur-image-skeleton:visible')).toHaveCount(0)
  })

  test('cycles every showcased cover into view at each breakpoint', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('http://localhost:3000/')
    const tracks = page.locator('.gallery-track:visible')
    await expect(tracks).toHaveCount(6)
    const expected = await covers(tracks)
    expect(expected.length).toBeGreaterThan(0)
    for (const [width, count] of breakpoints) {
      await page.setViewportSize({ width, height: 720 })
      await expect(tracks).toHaveCount(count)
      await expectLoaded(tracks)
      // Seek through one loop without waiting several minutes for a long gallery.
      const visible = await tracks.evaluateAll((columns) => {
        const seen = new Set<string>()
        for (const column of columns) {
          const animation = column.getAnimations()[0]
          animation.pause()
          const { duration } = animation.effect!.getTiming()
          const images = column.querySelectorAll('img')
          const steps = images.length * 2
          for (let step = 0; step < steps; step++) {
            animation.currentTime = (Number(duration) * step) / steps
            for (const image of images) {
              const rect = image.getBoundingClientRect()
              if (image.naturalWidth && rect.bottom > 0 && rect.top < innerHeight) {
                seen.add(image.getAttribute('src')!)
              }
            }
          }
        }
        return [...seen].sort()
      })
      expect(visible, `covers visible at ${width}px`).toEqual(expected)
    }
  })

  test('shows decoded images after reload and at each breakpoint', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('http://localhost:3000/')
    const tracks = page.locator('.gallery-track:visible')
    await expect(tracks.first().locator('img').first()).toHaveJSProperty('complete', true)
    await page.reload()
    await expect(page.locator('html')).not.toHaveClass(/lenis/)
    for (const [width, count] of breakpoints) {
      await page.setViewportSize({ width, height: 720 })
      await expect(tracks).toHaveCount(count)
      await expectLoaded(tracks)
      await expect(tracks.first()).toHaveCSS('animation-name', 'none')
      await expect
        .poll(() =>
          tracks.evaluateAll((elements) =>
            elements.every((track) => {
              const image = track.querySelector('img')
              return (
                image &&
                image.naturalWidth > 0 &&
                image.getBoundingClientRect().top < innerHeight &&
                !image.parentElement?.querySelector('.blur-image-skeleton')
              )
            }),
          ),
        )
        .toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
    }
    await page.getByRole('link', { name: 'ENTER' }).click()
    await page.getByRole('link', { name: 'Homepage smoke category' }).click()
    await page.getByRole('link', { name: 'Homepage smoke project' }).click()
    await expect(page.getByRole('heading', { name: 'Homepage smoke project' })).toBeVisible()
  })

  test('removes the placeholder after an image fails', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.route('**/_next/image**', (route) => route.fulfill({ status: 404 }))
    await page.goto('http://localhost:3000/')
    const image = page.locator('.gallery-track img').first()
    await expect(image).toHaveJSProperty('complete', true)
    await expect(image).toHaveJSProperty('naturalWidth', 0)
    await expect(image.locator('..').locator('.blur-image-skeleton')).toHaveCount(0)
  })
})
