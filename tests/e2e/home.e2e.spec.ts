import { expect, test } from '@playwright/test'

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
    // The animation starts halfway through the list. Offscreen copies remain lazy.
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

  test('shows decoded images after reload and at each breakpoint', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('http://localhost:3000/')
    const tracks = page.locator('.gallery-track:visible')
    await expect(tracks.first().locator('img').first()).toHaveJSProperty('complete', true)
    await page.reload()
    for (const [width, count] of [
      [375, 2],
      [800, 4],
      [1280, 6],
    ]) {
      await page.setViewportSize({ width, height: 720 })
      await expect(tracks).toHaveCount(count)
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
