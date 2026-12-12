import { expect, test, type Browser, type Page } from '@playwright/test'

const preview = 'http://127.0.0.1:4177'
const dev = 'http://127.0.0.1:5177'
const heading = 'พัฒนาเว็บแอปและระบบภายในองค์กรที่ใช้งานง่ายและดูแลต่อได้ในระยะยาว'
const expectedProjects = ['Flowcast', 'UNORA', 'GEMS', 'FaceShutter']

async function themedPage(browser: Browser, url: string, theme: 'light' | 'dark', javascriptEnabled = true) {
  const context = await browser.newContext({ colorScheme: theme, javaScriptEnabled: javascriptEnabled })
  const page = await context.newPage()
  await page.goto(url)
  return { context, page }
}

async function contrast(page: Page, selector: string) {
  return page.locator(selector).evaluateAll((elements) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    const rgba = (value: string): [number, number, number, number] => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = value
      context.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
      return [r, g, b, a / 255]
    }
    const rgb = (value: string): [number, number, number] | null => {
      const [r, g, b, alpha] = rgba(value)
      return alpha === 0 ? null : [r, g, b]
    }
    const colorAlpha = (value: string) => rgba(value)[3]
    const luminance = (color: [number, number, number]) => {
      const [r, g, b] = color.map((channel) => channel / 255).map((channel) => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4)
      return .2126 * r + .7152 * g + .0722 * b
    }
    const composite = (top: [number, number, number], bottom: [number, number, number], alpha: number) => top.map((c, i) => c * alpha + bottom[i] * (1 - alpha)) as [number, number, number]
    return elements.filter((element) => {
      const rect = element.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0 && getComputedStyle(element).visibility !== 'hidden'
    }).map((element) => {
      const style = getComputedStyle(element)
      let foreground: [number, number, number] = rgb(style.color) ?? [0, 0, 0]
      let alpha = Number.parseFloat(style.opacity)
      let parent = element.parentElement
      while (parent) {
        alpha *= Number.parseFloat(getComputedStyle(parent).opacity)
        parent = parent.parentElement
      }
      let background: [number, number, number] = [255, 255, 255]
      let node: Element | null = element
      while (node) {
        const color = rgb(getComputedStyle(node).backgroundColor)
        if (color) {
          const opacity = Number.parseFloat(getComputedStyle(node).opacity)
          background = composite(color, background, opacity)
          if (opacity >= 1) break
        }
        node = node.parentElement
      }
      foreground = composite(foreground, background, alpha * colorAlpha(style.color))
      const a = luminance(foreground), b = luminance(background)
      return { text: (element.textContent ?? '').trim().slice(0, 45), color: style.color, background: getComputedStyle(element).backgroundColor, ratio: (Math.max(a, b) + .05) / (Math.min(a, b) + .05) }
    })
  })
}

async function focusOutlineContrast(page: Page, selector: string, index = 0) {
  return page.locator(selector).nth(index).evaluate((element) => {
    const style = getComputedStyle(element)
    const backing = style.boxShadow.match(/rgba?\([^)]*\)/)?.[0]
    if (!backing) return { outlineWidth: style.outlineWidth, outlineColor: style.outlineColor, boxShadow: style.boxShadow, ratio: 0 }
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    const parse = (color: string) => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((channel) => channel / 255).map((channel) => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4)
    }
    const luminance = (color: number[]) => .2126 * color[0] + .7152 * color[1] + .0722 * color[2]
    const foreground = luminance(parse(style.outlineColor))
    const background = luminance(parse(backing))
    return { outlineWidth: style.outlineWidth, outlineColor: style.outlineColor, boxShadow: style.boxShadow, ratio: (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05) }
  })
}

test.describe('TC-001 static site, semantics and responsive behavior', () => {
  test('TC-001.02 serves prerendered content, metadata and real assets on dev and preview', async ({ request }) => {
    for (const origin of [preview, dev]) {
      const response = await request.get(origin)
      expect(response.ok()).toBeTruthy()
      const html = await response.text()
      expect(html).toContain('<html lang="th">')
      expect(html).not.toMatch(/%%(?:TITLE|DESCRIPTION)%%/)
      expect(html).toContain('<h1')
      expect(html).toContain(heading)
      for (const name of expectedProjects) expect(html).toContain(name)
      for (const id of ['work', 'skills', 'contact']) expect(html).toContain(`id="${id}"`)
      expect(html).toMatch(origin === dev ? /href="\/src\/index\.css"/ : /href="\/assets\/[^" ]+\.css"/)
      expect(html).toContain('href="#work"')
      expect(html).toContain('href="#skills"')
      expect(html).toContain('href="#contact"')
    }
  })

  test('TC-001.03 renders a styled, usable static page with JavaScript disabled in both color schemes and URLs', async ({ browser }) => {
    for (const [origin, theme] of [[preview, 'light'], [dev, 'dark'], [dev, 'light'], [preview, 'dark']] as const) {
      const { context, page } = await themedPage(browser, origin, theme, false)
      await expect(page.locator('h1')).toHaveText(heading)
      await expect(page.locator('.project-summary')).toHaveCount(4)
      await expect(page.locator('.project-details').first()).toHaveAttribute('open', '')
      await expect(page.locator('.project-details').nth(1)).not.toHaveAttribute('open', '')
      await expect(page.locator('.theme-toggle')).toBeHidden()
      await expect(page.locator('.scroll-progress')).toBeHidden()
      await expect(page.locator('.project-open')).toHaveCount(4)
      await expect(page.locator('.project-open:visible')).toHaveCount(0)
      await expect(page.locator('.project-content').nth(1)).toBeHidden()
      const colors = await page.locator('html').evaluate((el) => ({ page: getComputedStyle(el).backgroundColor, text: getComputedStyle(el).color }))
      expect(colors.page).toBe(theme === 'dark' ? 'rgb(40, 40, 40)' : 'rgb(251, 241, 199)')
      expect(colors.text).toBe(theme === 'dark' ? 'rgb(235, 219, 178)' : 'rgb(60, 56, 54)')
      const cssHref = await page.locator('link[rel="stylesheet"][href^="/"]').getAttribute('href')
      expect(cssHref).toBeTruthy()
      expect((await context.request.get(new URL(cssHref!, origin).toString())).ok()).toBeTruthy()
      await page.getByRole('link', { name: 'ผลงาน', exact: true }).click()
      await expect(page).toHaveURL(/#work$/)
      const details = page.locator('.project-details').nth(1)
      await details.locator('summary').click()
      await expect(details).toHaveAttribute('open', '')
      await context.close()
    }
  })

  test('TC-001.04 hydrates both fixtures without local asset or hydration errors when remote fonts fail', async ({ browser }) => {
    for (const origin of [preview, dev]) {
      const context = await browser.newContext()
      await context.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort())
      const page = await context.newPage()
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => { if (message.type() === 'error' && /hydration|did not match|server html/i.test(message.text())) errors.push(message.text()) })
      page.on('requestfailed', (request) => { if (new URL(request.url()).host === '127.0.0.1') errors.push(request.url()) })
      page.on('response', (response) => { if (new URL(response.url()).host === '127.0.0.1' && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`) })
      await page.goto(origin)
      await expect(page.locator('.theme-toggle')).toBeVisible()
      await expect(page.locator('h1')).toHaveText(heading)
      await page.locator('.theme-toggle').click()
      await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).toMatch(/^(light|dark)$/)
      expect(errors.filter((error) => /hydration|did not match|server html/i.test(error))).toEqual([])
      expect(errors).toEqual([])
      await context.close()
    }
  })

  test('TC-001.05 exposes required heading structure, names, values, links, metadata and footer', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText(heading)
    await expect(page.getByRole('navigation', { name: 'เมนูหลัก' })).toBeVisible()
    await expect(page.locator('main')).toHaveAttribute('id', 'main-content')
    await expect(page.locator('#work h2')).toBeVisible()
    await expect(page.locator('#skills h2')).toBeVisible()
    await expect(page.locator('#contact h2')).toBeVisible()
    await expect(page.locator('.status-grid')).toBeVisible()
    await expect(page.locator('.contact-email')).toHaveAttribute('href', 'mailto:khumnoiw.contact@gmail.com')
    await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/Mesww')
    await expect(page.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/worawut-khumnoi-3b806635b')
    await expect(page.locator('footer')).toContainText('© 2026 Worawut Khumnoi')
    expect(await page.title()).toBeTruthy()
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy()
    const projects = page.locator('.project-details')
    await expect(projects).toHaveCount(4)
    for (let index = 0; index < 4; index++) await expect(projects.nth(index).locator('.project-title')).toHaveText(expectedProjects[index])
    await expect(page.locator('.project-year')).toHaveText(['2026', '2026', '2025', '2025'])
  })

  for (const width of [1440, 1024, 761, 760, 360]) {
    test(`TC-001.06 fits viewport at ${width}px and follows the responsive columns`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      await expect(page.locator('h1')).toBeVisible()
      const layout = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        shellWidth: document.querySelector('.page-shell')!.getBoundingClientRect().width,
        heroColumns: getComputedStyle(document.querySelector('.hero')!).gridTemplateColumns,
        skillColumns: getComputedStyle(document.querySelector('.skills-grid')!).gridTemplateColumns,
        bodyLine: Number.parseFloat(getComputedStyle(document.body).lineHeight) / Number.parseFloat(getComputedStyle(document.body).fontSize),
        headingLine: Number.parseFloat(getComputedStyle(document.querySelector('h1')!).lineHeight) / Number.parseFloat(getComputedStyle(document.querySelector('h1')!).fontSize),
      }))
      expect(layout.overflow).toBe(false)
      expect(layout.shellWidth).toBeLessThanOrEqual(62 * 16)
      expect(layout.heroColumns.split(' ').length).toBe(width <= 760 ? 1 : 2)
      expect(layout.skillColumns.split(' ').length).toBe(width <= 760 ? 1 : 3)
      expect(layout.bodyLine).toBeGreaterThanOrEqual(1.75)
      // CSSOM rounds computed line-height to device pixels at fractional font sizes.
      expect(layout.headingLine).toBeGreaterThanOrEqual(1.249)
      await expect(page.locator('.project-summary').last()).toBeVisible()
    })
  }

  test('TC-001.07 supports skip navigation, focus indication, nav fragments and keyboard controls in both themes', async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.goto('/')
      await page.keyboard.press('Tab')
      const skip = page.locator('.skip-link')
      await expect(skip).toBeFocused()
      await expect(skip).toHaveCSS('outline-width', '3px')
      await page.keyboard.press('Enter')
      await expect(page.locator('#main-content')).toBeFocused()
      await page.getByRole('link', { name: 'ผลงาน', exact: true }).click()
      await expect(page).toHaveURL(/#work$/)
      const toggle = page.locator('.theme-toggle')
      const before = await toggle.getAttribute('aria-pressed')
      await toggle.focus()
      await expect(toggle).toHaveCSS('outline-width', '3px')
      await page.keyboard.press('Space')
      await expect(toggle).toHaveAttribute('aria-pressed', before === 'true' ? 'false' : 'true')
      const first = page.locator('.project-details').first()
      const second = page.locator('.project-details').nth(1)
      await second.locator('summary').focus()
      await page.keyboard.press('Space')
      await expect(second).toHaveAttribute('open', '')
      await expect(first).toHaveAttribute('open', '')

      await page.evaluate((value) => { document.documentElement.dataset.theme = value }, theme)
      // Use real keyboard navigation so :focus-visible applies in every engine.
      await page.locator('.project-open').last().focus()
      for (const selector of ['.contact-email', '.contact-links a']) {
        const links = page.locator(selector)
        for (let index = 0; index < await links.count(); index++) {
          const focused = links.nth(index)
          await page.keyboard.press('Tab')
          await expect(focused).toBeFocused()
          await expect(focused).not.toHaveCSS('box-shadow', 'none')
          const metrics = await focusOutlineContrast(page, selector, index)
          expect(metrics.outlineWidth).toBe('3px')
          expect(metrics.ratio, JSON.stringify(metrics)).toBeGreaterThanOrEqual(3)
        }
      }
    }
  })

  test('TC-001.08 keeps computed text contrast at or above 4.5:1 on both theme backgrounds and active spotlight', async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.goto('/')
      await page.evaluate((value) => { document.documentElement.dataset.theme = value }, theme)
      await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
      await page.locator('.status-card').hover({ position: { x: 30, y: 30 } })
      const selectors = ['h1,h2,h3,p,dt,dd,footer,a,button,.project-version,.project-year,.chip,.skill-list li']
      const samples = await contrast(page, selectors[0])
      const failures = samples.filter((sample) => sample.ratio < 4.5)
      expect(failures, JSON.stringify(failures)).toEqual([])
      expect(await page.locator('.status-card').evaluate((el) => getComputedStyle(el).backgroundImage)).toContain('radial-gradient')
    }
  })

  test('TC-001.09 follows system, stores valid overrides, ignores invalid values and tolerates blocked storage', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' })
    const page = await context.newPage()
    await page.goto(preview)
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe('rgb(40, 40, 40)')
    await page.emulateMedia({ colorScheme: 'light' })
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe('rgb(251, 241, 199)')
    await page.emulateMedia({ colorScheme: 'dark' })
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe('rgb(40, 40, 40)')
    const toggle = page.locator('.theme-toggle')
    await toggle.click()
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).toBe('light')
    await expect.poll(() => page.evaluate(() => localStorage.getItem('lifecycle-theme'))).toBe('light')
    await context.close()

    const saved = await browser.newContext({ colorScheme: 'dark' })
    await saved.addInitScript(() => localStorage.setItem('lifecycle-theme', 'light'))
    const savedPage = await saved.newPage()
    await savedPage.goto(preview)
    await expect(savedPage.locator('html')).toHaveAttribute('data-theme', 'light')
    await saved.close()

    const invalid = await browser.newContext({ colorScheme: 'dark' })
    await invalid.addInitScript(() => localStorage.setItem('lifecycle-theme', 'sepia'))
    const invalidPage = await invalid.newPage()
    await invalidPage.goto(preview)
    await expect(invalidPage.locator('html')).not.toHaveAttribute('data-theme', 'sepia')
    await expect.poll(() => invalidPage.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe('rgb(40, 40, 40)')
    await invalid.close()

    const blocked = await browser.newContext({ colorScheme: 'light' })
    await blocked.addInitScript(() => Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('Storage blocked') } }))
    const blockedPage = await blocked.newPage()
    await blockedPage.goto(preview)
    await expect(blockedPage.locator('.theme-toggle')).toBeVisible()
    await expect(blockedPage.locator('.theme-toggle')).toHaveAttribute('aria-pressed', 'false')
    await blockedPage.locator('.theme-toggle').click()
    await expect(blockedPage.locator('html')).toHaveAttribute('data-theme', 'dark')
    await blocked.close()
  })

  test('TC-001 visual smoke captures 360px and wide layouts in light and dark', async ({ browser }) => {
    for (const width of [360, 1440]) {
      for (const theme of ['light', 'dark'] as const) {
        const context = await browser.newContext({ viewport: { width, height: 1000 }, colorScheme: theme, reducedMotion: 'reduce' })
        const page = await context.newPage()
        await page.goto(preview)
        await page.evaluate((value) => { document.documentElement.dataset.theme = value }, theme)
        await page.screenshot({ path: `/tmp/lifecycle-playwright/visual-${width}-${theme}.png`, fullPage: true, animations: 'disabled' })
        await context.close()
      }
    }
  })
})
