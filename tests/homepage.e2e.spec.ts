import { expect, test } from '@playwright/test'

test('homepage major flows work', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('.section-grid__section a').first()).toBeVisible()
  const engineTrigger = page.getByRole('button', { name: /搜索引擎/i })
  const engineOptions = page.getByRole('option')
  const selectedOption = page.locator('[role="option"][aria-selected="true"]')
  await engineTrigger.hover()
  await expect(engineOptions.first()).toBeVisible()
  await engineTrigger.press('ArrowDown')
  await expect(selectedOption).toBeFocused()
  const selectedLabel = (await selectedOption.textContent())?.trim() ?? ''
  await page.keyboard.press('ArrowRight')
  await expect(engineOptions.nth(1)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('searchbox')).toBeFocused()

  await engineTrigger.click()
  await engineOptions.nth(1).click()
  await engineTrigger.hover()
  await expect(selectedOption).toBeVisible()
  await expect(selectedOption).toHaveText(/.+/)
  await expect(selectedOption).not.toHaveText(selectedLabel)

  await page.getByRole('switch', { name: /toggle light or dark theme|切换亮色或暗色主题/i }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.getByRole('button', { name: /switch display language|切换显示语言/i }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  await page.getByRole('button', { name: /open about panel|打开关于面板/i }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()

  await page.goto('/#about')
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('site data remains coherent and empty search keeps focus', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.section-grid__section a').first()).toBeVisible()

  const searchbox = page.getByRole('searchbox')
  await searchbox.fill('   ')
  await page.getByRole('button', { name: /^GO$/ }).click()
  await expect(searchbox).toBeFocused()

  await page.setViewportSize({ width: 480, height: 900 })
  await expect(page.locator('.section-grid__section a').first()).toBeVisible()
})

test('responsive widths stay usable without overflow or topbar collisions', async ({ page }) => {
  await page.goto('/')

  for (const viewport of [
    { width: 430, height: 932 },
    { width: 390, height: 844 },
    { width: 320, height: 740 },
  ]) {
    await page.setViewportSize(viewport)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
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

test('/rd renders redirect helper behavior without depending on homepage config labels', async ({ page }) => {
  await page.goto('/rd?mode=3&url=https://example.com/path?q=1')

  await expect(page.getByRole('heading', { level: 1, name: /smart redirect|智能跳转/i })).toBeVisible()
  await expect(page.getByRole('button', { name: /webvpn/i })).toBeVisible()
  await expect(page.getByRole('button', { name: /direct|直接/i })).toBeVisible()
  await expect(page.getByText(/WebVPN URL|WebVPN 网址/i)).toBeVisible()
  await expect(page.getByText(/Direct URL|直连网址/i)).toBeVisible()
  await expect(page.locator('.rd-page__code').first()).toContainText('https://example.com/path?q=1')
})

test('rd route styles stay scoped to rd instead of leaking onto home or 404', async ({ page }) => {
  const readStyles = () => page.evaluate(() => {
    const bodyStyle = getComputedStyle(document.body)
    const rdRoot = document.querySelector('.rd-page')
    const rdStyle = rdRoot ? getComputedStyle(rdRoot) : null

    return {
      bodyFontFamily: bodyStyle.fontFamily,
      bodyBackgroundImage: bodyStyle.backgroundImage,
      hasRdRoot: Boolean(rdRoot),
      rdFontFamily: rdStyle?.fontFamily ?? null,
      rdBackgroundImage: rdStyle?.backgroundImage ?? null,
    }
  })

  await page.goto('/')
  const home = await readStyles()
  expect(home.hasRdRoot).toBe(false)
  expect(home.bodyFontFamily).not.toContain('Noto Sans SC')
  expect(home.bodyBackgroundImage).toBe('none')

  await page.goto('/missing')
  const notFound = await readStyles()
  expect(notFound.hasRdRoot).toBe(false)
  expect(notFound.bodyFontFamily).not.toContain('Noto Sans SC')
  expect(notFound.bodyBackgroundImage).toBe('none')

  await page.goto('/rd?mode=3&url=https://example.com/path?q=1')
  const rd = await readStyles()
  expect(rd.hasRdRoot).toBe(true)
  expect(rd.bodyFontFamily).not.toContain('Noto Sans SC')
  expect(rd.rdFontFamily).toContain('Noto Sans SC')
  expect(rd.rdBackgroundImage).toContain('linear-gradient')
})
