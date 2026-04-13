import { expect, test } from '@playwright/test'

test('homepage major flows work', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1, name: 'ZJUIntl Index' })).toBeVisible()
  await expect(page.getByRole('link', { name: '知乎', exact: true })).toBeVisible()
  const engineTrigger = page.getByRole('button', { name: /搜索引擎/i })
  await engineTrigger.hover()
  await expect(page.locator('[data-engine-id="search-1"]')).toBeVisible()
  await engineTrigger.press('ArrowDown')
  await expect(page.locator('[data-engine-id="search-1"]')).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[data-engine-id="search-2"]')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('searchbox')).toBeFocused()
  await engineTrigger.click()
  await page.locator('[data-engine-id="search-3"]').click()
  await page.getByRole('switch', { name: /toggle light or dark theme|切换亮色或暗色主题/i }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.getByRole('button', { name: /switch display language|切换显示语言/i }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'ZJUIntl Index' })).toBeVisible()

  await page.getByRole('button', { name: /open about panel|打开关于面板/i }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()

  await page.goto('/#about')
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('dense fixture remains coherent and empty search keeps focus', async ({ page }) => {
  await page.goto('/?fixture=dense')
  await expect(page.getByRole('link', { name: '学在浙大' })).toBeVisible()

  const searchbox = page.getByRole('searchbox')
  await searchbox.fill('   ')
  await page.getByRole('button', { name: /^GO$/ }).click()
  await expect(searchbox).toBeFocused()

  await page.setViewportSize({ width: 480, height: 900 })
  await expect(page.getByRole('link', { name: '学在浙大' })).toBeVisible()
})

test('responsive widths stay usable without overflow or topbar collisions', async ({ page }) => {
  await page.goto('/')

  for (const viewport of [
    { width: 430, height: 932 },
    { width: 390, height: 844 },
    { width: 320, height: 740 },
  ]) {
    await page.setViewportSize(viewport)
    await expect(page.getByRole('heading', { level: 1, name: 'ZJUIntl Index' })).toBeVisible()
    await expect(page.getByRole('searchbox')).toBeVisible()

    const geometry = await page.evaluate(() => {
      const html = document.documentElement
      const brand = document.querySelector('.homepage-layout__brand')?.getBoundingClientRect()
      const controls = document.querySelector('.utility-controls')?.getBoundingClientRect()
      return {
        innerWidth: window.innerWidth,
        scrollWidth: html.scrollWidth,
        brandRight: brand?.right ?? 0,
        controlsLeft: controls?.left ?? window.innerWidth,
        controlsBottom: controls?.bottom ?? 0,
        brandTop: brand?.top ?? 0,
      }
    })

    expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.innerWidth)
    expect(geometry.brandRight).toBeLessThanOrEqual(geometry.controlsLeft)
    expect(geometry.controlsBottom).toBeGreaterThan(geometry.brandTop)
  }
})
