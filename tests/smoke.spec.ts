// The ONLY test file. Hard cap: 6 tests. Do not add tests here without owner approval (docs/testing.md).
import { expect, type Page, test } from '@playwright/test'
import { type Locale, locales } from '../src/i18n/locales'

// owner-written display name per locale (a missing locale fails type check)
const names: Record<Locale, string> = { en: 'ALEXANDER CHERNOV', kk: 'АЛЕКСАНДР ЧЕРНОВ', ru: 'АЛЕКСАНДР ЧЕРНОВ' }

function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  return errors
}

for (const locale of locales) {
  const name = names[locale]
  test(`${locale}: renders with the field, no errors, no overflow at 390px`, async ({ page }) => {
    const errors = collectErrors(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/${locale}/?tier=full`)
    await expect(page.locator('h1')).toHaveText(name)
    await expect(page.locator('html')).toHaveAttribute('data-field', 'on', { timeout: 10_000 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(errors).toEqual([])
  })
}

test('language switcher keeps the #hash', async ({ page }) => {
  await page.goto('/en/#hero')
  await page.locator('a[data-lang="kk"]').click()
  await expect(page).toHaveURL(/\/kk\/#hero$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'kk')
})

test('static tier and reduced motion: content without canvas loop or errors', async ({ page }) => {
  const errors = collectErrors(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/ru/?tier=static')
  await expect(page.locator('h1')).toHaveText(names.ru)
  await expect(page.locator('html')).toHaveAttribute('data-tier', 'static')
  expect(errors).toEqual([])
})
