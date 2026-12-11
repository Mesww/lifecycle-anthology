import { expect, test } from '@playwright/test'

const themeButton = 'button.theme-toggle'
type ViewTransitionLike = { ready: Promise<void>; updateCallbackDone: Promise<void>; finished: Promise<void>; skipTransition(): void }

test.describe('TC-001 motion and browser fallbacks', () => {
  test('TC-001.10 uses the theme button as the transition origin and cleans up', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(document, 'startViewTransition', {
        configurable: true,
        value: (update: () => void) => {
          const root = document.documentElement as HTMLElement & { __transitionCalls?: number; __transitionSnapshot?: Record<string, string> }
          root.__transitionCalls = (root.__transitionCalls ?? 0) + 1
          root.__transitionSnapshot = {
            x: root.style.getPropertyValue('--theme-x'),
            y: root.style.getPropertyValue('--theme-y'),
            radius: root.style.getPropertyValue('--theme-radius'),
            transitioning: String(root.classList.contains('theme-transitioning')),
          }
          update()
          return {
            ready: Promise.resolve(),
            updateCallbackDone: Promise.resolve(),
            finished: Promise.resolve(),
            skipTransition() {},
          }
        },
      })
    })
    await page.goto('/')
    const button = page.locator(themeButton)
    await expect(button).toBeVisible()

    const box = await button.boundingBox()
    expect(box).not.toBeNull()
    const before = await button.getAttribute('aria-pressed')
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', before === 'true' ? 'false' : 'true')
    await expect.poll(() => page.evaluate(() => (document.documentElement as HTMLElement & { __transitionCalls?: number }).__transitionCalls)).toBe(1)
    const metrics = await page.evaluate(() => (document.documentElement as HTMLElement & { __transitionSnapshot?: Record<string, string> }).__transitionSnapshot!)
    expect(parseFloat(metrics.x)).toBeCloseTo(box!.x + box!.width / 2, 1)
    expect(parseFloat(metrics.y)).toBeCloseTo(box!.y + box!.height / 2, 1)
    const viewport = page.viewportSize()!
    const centerX = box!.x + box!.width / 2
    const centerY = box!.y + box!.height / 2
    const expectedRadius = Math.max(
      Math.hypot(centerX, centerY),
      Math.hypot(viewport.width - centerX, centerY),
      Math.hypot(centerX, viewport.height - centerY),
      Math.hypot(viewport.width - centerX, viewport.height - centerY),
    ) + 2
    expect(parseFloat(metrics.radius)).toBeCloseTo(expectedRadius, 0)
    expect(metrics.transitioning).toBe('true')
    const nativeTransitionRule = await page.evaluate(() => {
      const matches: string[] = []
      const visit = (rules: CSSRuleList) => {
        for (const rule of Array.from(rules)) {
          if (rule instanceof CSSStyleRule && rule.selectorText.includes('::view-transition-new(root)')) matches.push(rule.cssText)
          if ('cssRules' in rule) visit((rule as CSSGroupingRule).cssRules)
        }
      }
      for (const sheet of Array.from(document.styleSheets)) {
        try { visit(sheet.cssRules) } catch { /* Ignore inaccessible external sheets. */ }
      }
      return matches.join('\n')
    })
    expect(nativeTransitionRule).toContain('circle-reveal')
    expect(nativeTransitionRule).toMatch(/(?:700ms|0\.7s)/)
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('theme-transitioning'))).toBe(false)
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--theme-radius').trim())).toBe('')
  })

  test('TC-001.10 updates immediately when View Transitions are missing or motion is reduced', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(document, 'startViewTransition', { configurable: true, value: undefined })
    })
    await page.goto('/')
    const button = page.locator(themeButton)
    const initial = await page.evaluate(() => document.documentElement.dataset.theme)
    await button.focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).not.toBe(initial)
    await expect(page.locator('html')).not.toHaveClass(/theme-transitioning/)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    const next = await page.evaluate(() => document.documentElement.dataset.theme)
    await button.click()
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).not.toBe(next)
    await expect(page.locator('html')).not.toHaveClass(/theme-transitioning/)
  })

  test('TC-001.10 uses the browser View Transition snapshot when that API is available', async ({ page }) => {
    await page.addInitScript(() => {
      const doc = document as Document & {
        startViewTransition?: (callback: () => void) => ViewTransitionLike
      }
      const nativeStart = doc.startViewTransition?.bind(document)
      if (!nativeStart) return
      doc.startViewTransition = (callback) => {
        const transition = nativeStart(callback)
        const root = document.documentElement as HTMLElement & { __nativeViewTransition?: ViewTransitionLike; __newSnapshotDuration?: string }
        root.__nativeViewTransition = transition
        void transition.ready.then(() => {
          root.__newSnapshotDuration = getComputedStyle(root, '::view-transition-new(root)').animationDuration
        })
        return transition
      }
    })
    await page.goto('/')
    const supported = await page.evaluate(() => typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function')
    test.skip(!supported, 'This browser does not implement the native View Transition API.')

    const button = page.locator(themeButton)
    const before = await button.getAttribute('aria-pressed')
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', before === 'true' ? 'false' : 'true')
    await expect.poll(() => page.evaluate(() => (document.documentElement as HTMLElement & { __nativeViewTransition?: ViewTransitionLike }).__nativeViewTransition !== undefined)).toBe(true)
    await page.evaluate(async () => {
      const root = document.documentElement as HTMLElement & { __nativeViewTransition?: ViewTransitionLike }
      await root.__nativeViewTransition!.ready
    })
    await expect.poll(() => page.evaluate(() => (document.documentElement as HTMLElement & { __newSnapshotDuration?: string }).__newSnapshotDuration)).toMatch(/^(700ms|0\.7s)$/)
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('theme-transitioning'))).toBe(false)
  })

  test('TC-001.11 reveals sections, projects and skills once with the specified stagger', async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 500 })
    await page.goto('/')
    await expect(page.locator('html')).toHaveClass(/reveal-ready/)
    await expect(page.locator('#work')).not.toHaveClass(/\bin\b/)

    const items = page.locator('[data-reveal="project"]')
    await expect(items).toHaveCount(4)
    const heroMotion = await page.evaluate(() => [
      '.hero-heading', '.hero-description', '.hero-actions', '.hero .status-card',
    ].map((selector) => getComputedStyle(document.querySelector(selector)!).animationDelay))
    expect(heroMotion).toEqual(['0s', '0.15s', '0.3s', '0.45s'])

    const timeline = page.locator('.project-list')
    await expect.poll(() => timeline.evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element, '::before').transform).d)).toBeCloseTo(0, 1)
    for (let index = 0; index < 4; index += 1) {
      const delay = await items.nth(index).evaluate((element) => parseFloat(getComputedStyle(element).transitionDelay))
      expect(delay).toBeCloseTo(0.1 + index * 0.15, 2)
      await items.nth(index).scrollIntoViewIfNeeded()
      await expect(items.nth(index)).toHaveClass(/\bin\b/)
    }
    await expect(page.locator('#work')).toHaveClass(/\bin\b/)
    await expect.poll(() => timeline.evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element, '::before').transform).d)).toBeCloseTo(1, 1)
    await expect(items.first().locator('.project-version')).toHaveCSS('animation-name', 'badge-pop')
    const headingUnderline = page.locator('#work .section-heading')
    await expect.poll(() => headingUnderline.evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element, '::after').transform).a)).toBeCloseTo(1, 1)
    await expect.poll(() => headingUnderline.evaluate((element) => getComputedStyle(element, '::after').transitionDuration)).toBe('0.55s')

    const skills = page.locator('[data-reveal="skill"]')
    await expect(skills).toHaveCount(3)
    const skillDelays = await skills.evaluateAll((elements) => elements.map((element) => parseFloat(getComputedStyle(element).transitionDelay)))
    expect(skillDelays[0]).toBeLessThan(skillDelays[1])
    expect(skillDelays[1]).toBeLessThan(skillDelays[2])
    for (let index = 0; index < 3; index += 1) {
      await skills.nth(index).scrollIntoViewIfNeeded()
      await expect(skills.nth(index)).toHaveClass(/\bin\b/)
    }
    await page.locator('#contact').scrollIntoViewIfNeeded()
    await expect(page.locator('#contact')).toHaveClass(/\bin\b/)
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(items.first()).toHaveClass(/\bin\b/)
  })

  test('TC-001.11 leaves content visible when IntersectionObserver is unavailable', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'IntersectionObserver', { configurable: true, value: undefined })
    })
    await page.goto('/')
    await expect(page.locator('html')).not.toHaveClass(/reveal-ready/)
    for (const target of await page.locator('[data-reveal]').all()) {
      await expect(target).toHaveCSS('opacity', '1')
    }
    await expect(page.locator('#contact')).toBeVisible()
  })

  test('TC-001.12 tracks normalized scroll progress and refreshes after disclosure/layout changes', async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 700 })
    await page.goto('/')
    const bar = page.locator('.scroll-progress')
    await expect(bar).toHaveCSS('display', 'block')
    await expect(bar).toHaveCSS('position', 'fixed')
    await expect(bar).toHaveCSS('height', '3px')
    await expect.poll(() => bar.evaluate((element) => getComputedStyle(element).getPropertyValue('--progress').trim())).toBe('0')
    await page.evaluate(() => window.scrollTo(0, Math.round((document.documentElement.scrollHeight - innerHeight) / 2)))
    await expect.poll(() => bar.evaluate((element) => Number(getComputedStyle(element).getPropertyValue('--progress')))).toBeGreaterThan(0.4)
    await expect.poll(() => bar.evaluate((element) => Number(getComputedStyle(element).getPropertyValue('--progress')))).toBeLessThan(0.6)
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await expect.poll(() => bar.evaluate((element) => Number(getComputedStyle(element).getPropertyValue('--progress')))).toBe(1)

    const second = page.locator('.project-details').nth(1)
    const progressError = () => bar.evaluate((element) => {
      const scrolling = document.scrollingElement!
      const max = scrolling.scrollHeight - innerHeight
      const expected = max > 0 ? scrolling.scrollTop / max : 0
      const actual = Number(getComputedStyle(element).getPropertyValue('--progress'))
      return Math.abs(actual - expected)
    })
    await second.locator('summary').click()
    await expect(second).toHaveAttribute('open', '')
    await expect.poll(progressError).toBeLessThan(0.005)
    await page.setViewportSize({ width: 1100, height: 650 })
    await expect.poll(progressError).toBeLessThan(0.005)
    await page.evaluate(async () => {
      const details = document.querySelectorAll('.project-details')[1]!
      await Promise.all(details.getAnimations({ subtree: true }).map((animation) => animation.finished.catch(() => undefined)))
      const scrolling = document.scrollingElement!
      scrolling.scrollTop = scrolling.scrollHeight
    })
    await expect.poll(() => bar.evaluate((element) => Number(getComputedStyle(element).getPropertyValue('--progress')))).toBe(1)
    const transformOrigin = await bar.evaluate((element) => getComputedStyle(element).transformOrigin)
    expect(transformOrigin).toMatch(/^0px /)
    await expect(bar).toHaveCSS('height', '3px')
  })

  test('TC-001.13 applies the specified hover effects and live spotlight coordinates', async ({ page }) => {
    await page.goto('/')
    const primary = page.locator('.button-primary')
    await primary.hover()
    await expect(primary).toHaveCSS('transform', /matrix\(1, 0, 0, 1, 0, -3\)/)

    const summary = page.locator('.project-summary').nth(1)
    await summary.hover()
    await expect(summary.locator('.project-title')).toHaveCSS('transform', /matrix\(1, 0, 0, 1, 6, 0\)/)
    const chip = page.locator('.chip').first()
    const projectChipFill = await chip.evaluate((element) => getComputedStyle(element).backgroundColor)
    await chip.hover()
    await expect(chip).toHaveCSS('transform', /matrix\(1, 0, 0, 1, 0, -2\)/)
    await expect.poll(() => chip.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe(projectChipFill)
    const skillChip = page.locator('#skills .skill-list .chip').first()
    await skillChip.scrollIntoViewIfNeeded()
    const skillChipFill = await skillChip.evaluate((element) => getComputedStyle(element).backgroundColor)
    await skillChip.hover()
    await expect(skillChip).toHaveCSS('transform', /matrix\(1, 0, 0, 1, 0, -2\)/)
    await expect.poll(() => skillChip.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe(skillChipFill)
    const email = page.locator('.contact-email')
    await email.scrollIntoViewIfNeeded()
    await email.hover()
    await expect.poll(() => email.evaluate((element) => getComputedStyle(element, '::after').height)).toBe('7px')

    const card = page.locator('.status-card')
    await card.scrollIntoViewIfNeeded()
    const rect = await card.boundingBox()
    expect(rect).not.toBeNull()
    await page.mouse.move(rect!.x + rect!.width * 0.3, rect!.y + rect!.height * 0.4)
    await expect(card).toHaveAttribute('data-spotlight', 'true')
    const spot = await card.evaluate((element) => ({ x: parseFloat(element.style.getPropertyValue('--mx')), y: parseFloat(element.style.getPropertyValue('--my')) }))
    expect(Math.abs(spot.x - rect!.width * 0.3)).toBeLessThan(1.5)
    expect(Math.abs(spot.y - rect!.height * 0.4)).toBeLessThan(1.5)
    await page.mouse.move(0, 0)
    await expect(card).not.toHaveAttribute('data-spotlight')
  })

  test('TC-001.13 reduced motion disables visual movement while keeping reveals visible', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.locator('#contact')).toBeVisible()
    const values = await page.locator('.button-primary').evaluate((element) => ({
      duration: getComputedStyle(element).transitionDuration,
      animation: getComputedStyle(element).animationDuration,
    }))
    const seconds = (duration: string) => duration.trim().endsWith('ms')
      ? parseFloat(duration) / 1000
      : parseFloat(duration)
    expect(values.duration.split(',').every((duration) => seconds(duration) <= 0.001)).toBe(true)
    expect(seconds(values.animation)).toBeLessThanOrEqual(0.001)
    const button = page.locator('.button-primary')
    const before = await button.evaluate((element) => getComputedStyle(element).transform)
    await button.hover()
    await expect(button).toHaveCSS('transform', before)
  })

  test('TC-001.14 keeps native project disclosure state independent and marker synchronized', async ({ page }) => {
    await page.goto('/')
    const first = page.locator('.project-details').first()
    const second = page.locator('.project-details').nth(1)
    await expect(first).toHaveAttribute('open', '')
    const supportsIntrinsic = await page.evaluate(() => CSS.supports('interpolate-size: allow-keywords'))
    const markerAngle = (details: typeof first) => details.locator('.project-marker').evaluate((element) => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(element).transform)
      return Math.round(Math.atan2(matrix.b, matrix.a) * 180 / Math.PI)
    })
    await expect.poll(() => markerAngle(first)).toBe(45)
    await expect(second).not.toHaveAttribute('open', '')
    await expect.poll(() => markerAngle(second)).toBe(0)
    await second.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(second).toHaveAttribute('open', '')
    await expect.poll(() => markerAngle(second)).toBe(45)
    if (supportsIntrinsic) {
      await expect.poll(() => second.evaluate((element) => getComputedStyle(element).getPropertyValue('interpolate-size').trim())).toBe('allow-keywords')
      await expect.poll(() => second.evaluate((element) => getComputedStyle(element, '::details-content').transitionDuration)).toContain('0.3s')
    } else {
      await expect(second.locator('.project-content')).toHaveCSS('animation-name', 'content-enter')
    }
    await first.locator('summary').click()
    await expect(first).not.toHaveAttribute('open', '')
    await expect(second).toHaveAttribute('open', '')
    await expect.poll(() => markerAngle(first)).toBe(0)
    await expect.poll(() => markerAngle(second)).toBe(45)
    await expect(first.locator('.project-content')).toBeHidden()
    await expect(second.locator('.project-content')).toBeVisible()
  })
})
