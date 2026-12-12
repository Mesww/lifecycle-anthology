import { expect, test, type Page } from '@playwright/test'

import { projects, type Screenshot } from '../src/data/projects'

const dev = 'http://127.0.0.1:5177'
const names = ['Flowcast', 'UNORA', 'GEMS', 'FaceShutter']
const slugs = ['flowcast', 'unora', 'gems', 'faceshutter']

async function injectGalleryData(page: Page, screenshots: Screenshot[]) {
  let releaseDelay!: () => void
  const delayedResponse = new Promise<void>((resolve) => { releaseDelay = resolve })
  await page.route('**/src/data/projects.ts**', async (route) => {
    const response = await route.fetch()
    const source = await response.text()
    const replacement = `${source}\nprojects[0].screenshots = ${JSON.stringify(screenshots)};\n`
    await route.fulfill({ response, body: replacement })
  })
  await page.route('**/test-images/*.svg', async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path.endsWith('/failed.svg')) {
      await route.fulfill({ status: 404, contentType: 'text/plain', body: 'synthetic fixture failure' })
      return
    }
    if (path.endsWith('/delayed.svg')) await delayedResponse
    const label = path.split('/').at(-1) ?? 'fixture'
    await route.fulfill({
      contentType: 'image/svg+xml',
      body: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#d0e4ff"/><text x="32" y="190" font-size="36">Synthetic test asset ${label}</text></svg>`,
    })
  })
  return releaseDelay
}

async function openCase(page: Page, index: number, keyboard = false) {
  const trigger = page.getByRole('button', { name: `ดูกรณีศึกษา ${names[index]}` })
  if (keyboard) {
    await trigger.focus()
    await page.keyboard.press('Enter')
  } else {
    await trigger.click()
  }
  const dialog = page.locator('.project-dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('#project-detail-title')).toHaveText(names[index])
  return { trigger, dialog }
}

test.describe('TC-003 project case studies', () => {
  test('TC-003.01 presents all four accessible case studies and restores trigger focus', async ({ page }) => {
    await page.goto('/')
    for (let index = 0; index < names.length; index++) {
      const { trigger, dialog } = await openCase(page, index, index === 0)
      await expect(dialog.locator('.case-category')).toBeVisible()
      await expect(dialog.locator('.case-overview')).not.toBeEmpty()
      for (const heading of ['ปัญหา', 'แนวทางแก้ไข', 'คุณค่าที่คาดหวัง', 'เทคโนโลยีที่ใช้']) {
        const section = dialog.locator('.case-row').filter({ has: page.getByRole('heading', { name: heading, exact: true }) })
        await expect(section.locator('p, li').first()).not.toBeEmpty()
      }
      await expect(dialog.getByRole('button', { name: 'ปิดรายละเอียดโปรเจกต์' })).toBeFocused()
      await dialog.getByRole('button', { name: 'ปิดรายละเอียดโปรเจกต์' }).click()
      await expect(dialog).toBeHidden()
      await expect(trigger).toBeFocused()
    }
  })

  test('TC-003.02 keeps case buttons independent from native disclosure state', async ({ page }) => {
    await page.goto('/')
    const first = page.locator('.project-details').nth(0)
    const second = page.locator('.project-details').nth(1)
    await expect(first).toHaveAttribute('open', '')
    await expect(second).not.toHaveAttribute('open', '')
    const button = page.getByRole('button', { name: 'ดูกรณีศึกษา UNORA' })
    await expect(button).toBeVisible()
    await button.click()
    await expect(page.locator('.project-dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('.project-dialog')).toBeHidden()
    await expect(first).toHaveAttribute('open', '')
    await expect(second).not.toHaveAttribute('open', '')
    await first.locator('summary').click()
    await expect(first).not.toHaveAttribute('open', '')
    await expect(button).toBeVisible()
    await button.click()
    await expect(page.locator('.project-dialog')).toBeVisible()
  })

  test('TC-003.03 preserves query and fragment while opening, closing, Back and Forward', async ({ page }) => {
    await page.goto('/?source=test#work')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.getByRole('button', { name: 'ดูกรณีศึกษา Flowcast' }).evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const originalScroll = await page.evaluate(() => window.scrollY)
    const trigger = page.getByRole('button', { name: 'ดูกรณีศึกษา Flowcast' })
    await trigger.click()
    await expect(page).toHaveURL(/\?source=test&project=flowcast#work$/)
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden')
    await page.getByRole('button', { name: 'ปิดรายละเอียดโปรเจกต์' }).click()
    await expect(page).toHaveURL(/\?source=test#work$/)
    await expect(page.locator('.project-dialog')).toBeHidden()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(originalScroll)
    await expect(trigger).toBeFocused()

    await trigger.click()
    await page.goBack()
    await expect(page.locator('.project-dialog')).toBeHidden()
    await page.goForward()
    await expect(page.locator('.project-dialog')).toBeVisible()
    await expect(page.locator('#project-detail-title')).toHaveText('Flowcast')
  })

  test('TC-003.04 opens a direct case link after hydration and closes without leaving the site', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/?source=test&project=gems#skills')
    await expect(page.locator('.project-dialog')).toBeVisible()
    await expect(page.locator('#project-detail-title')).toHaveText('GEMS')
    await page.reload()
    await expect(page.locator('.project-dialog')).toBeVisible()
    await page.getByRole('button', { name: 'ปิดรายละเอียดโปรเจกต์' }).click()
    await expect(page).toHaveURL(/\?source=test#skills$/)
    await expect(page.locator('.project-dialog')).toBeHidden()
    expect(errors).toEqual([])
  })

  test('TC-003.05 ignores invalid slugs and follows valid Back/Forward project entries', async ({ page }) => {
    for (const slug of ['', 'missing', 'Flowcast']) {
      await page.goto(`/?source=test${slug ? `&project=${slug}` : '&project='}#work`)
      await expect(page.locator('.project-dialog')).toBeHidden()
      await expect(page.locator('h1')).toBeVisible()
    }
    await page.goto('/?source=test&project=flowcast#work')
    await expect(page.locator('#project-detail-title')).toHaveText('Flowcast')
    await page.goto('/?source=test&project=gems#work')
    await expect(page.locator('#project-detail-title')).toHaveText('GEMS')
    await page.goBack()
    await expect(page.locator('#project-detail-title')).toHaveText('Flowcast')
    await page.goForward()
    await expect(page.locator('#project-detail-title')).toHaveText('GEMS')
  })

  test('TC-003.06 Escape closes the topmost modal and focus remains in the active modal', async ({ page }) => {
    await injectGalleryData(page, [])
    await page.goto(dev)
    const { trigger, dialog } = await openCase(page, 0)
    await expect(page.locator('.project-gallery')).toHaveCount(0)
    await expect(dialog).toBeVisible()
    const close = dialog.getByRole('button', { name: 'ปิดรายละเอียดโปรเจกต์' })
    await close.focus()
    await page.keyboard.press('Tab')
    await expect(close).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(close).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('TC-003.07 production cases show complete text and only configured images', async ({ page }) => {
    for (const { slug, screenshots } of projects) {
      await page.goto(`/?project=${slug}`)
      const dialog = page.locator('.project-dialog')
      await expect(dialog).toBeVisible()
      await expect(dialog.locator('.case-overview')).not.toBeEmpty()
      await expect(dialog.locator('.case-row').filter({ has: page.getByRole('heading', { name: 'คุณค่าที่คาดหวัง' }) }).locator('p')).not.toBeEmpty()
      await expect(dialog.locator('.project-gallery')).toHaveCount(screenshots.length ? 1 : 0)
      if (!screenshots.length) await expect(dialog.locator('img')).toHaveCount(0)
    }
  })

  test('TC-003.08 one synthetic screenshot has caption and viewer without redundant navigation', async ({ page }) => {
    const releaseDelay = await injectGalleryData(page, [
      { src: '/test-images/delayed.svg', alt: 'ภาพทดสอบจำลองของโปรเจกต์', caption: 'คำบรรยายสังเคราะห์สำหรับทดสอบ' },
    ])
    await page.goto(`${dev}/?project=flowcast`, { waitUntil: 'domcontentloaded' })
    const gallery = page.locator('.project-gallery')
    await expect(gallery).toBeVisible()
    await expect(gallery.getByRole('status')).toHaveText('กำลังโหลดภาพ…')
    releaseDelay()
    await expect(gallery.locator('.project-gallery-preview')).toHaveAttribute('alt', 'ภาพทดสอบจำลองของโปรเจกต์')
    await expect(gallery.locator('.project-gallery-preview')).toBeVisible()
    await expect(gallery.locator('.project-gallery-caption')).toHaveText('คำบรรยายสังเคราะห์สำหรับทดสอบ')
    await expect(gallery.locator('.project-gallery-previous, .project-gallery-next, .project-gallery-thumbnails')).toHaveCount(0)
    const enlarge = gallery.getByRole('button', { name: 'ขยายภาพ' })
    await expect(enlarge).toBeEnabled()
    await enlarge.click()
    const viewer = page.locator('.project-image-dialog')
    await expect(viewer).toBeVisible()
    await expect(viewer.getByRole('img', { name: 'ภาพทดสอบจำลองของโปรเจกต์' })).toBeVisible()
    await expect(viewer.getByRole('button', { name: 'ปิดภาพขยาย' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(viewer).toBeHidden()
    await expect(enlarge).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.locator('.project-dialog')).toBeHidden()
  })

  test('TC-003.09 synthetic gallery preserves image order, wraps navigation, and recovers from failure', async ({ page }) => {
    await injectGalleryData(page, [
      { src: '/test-images/a.svg', alt: 'ภาพทดสอบหนึ่ง', caption: 'คำบรรยายหนึ่ง' },
      { src: '/test-images/b.svg', alt: 'ภาพทดสอบสอง', caption: 'คำบรรยายสอง' },
      { src: '/test-images/failed.svg', alt: 'ภาพทดสอบที่โหลดไม่ได้', caption: 'คำบรรยายสาม' },
    ])
    await page.goto(`${dev}/?project=flowcast`)
    const gallery = page.locator('.project-gallery')
    const preview = gallery.locator('.project-gallery-preview')
    await expect(preview).toHaveAttribute('alt', 'ภาพทดสอบหนึ่ง')
    await expect(gallery.locator('.project-gallery-thumbnail')).toHaveCount(3)
    await expect(gallery.getByRole('button', { name: 'ดูภาพที่ 1' })).toHaveAttribute('aria-pressed', 'true')
    await gallery.getByRole('button', { name: 'ภาพถัดไป' }).click()
    await expect(preview).toHaveAttribute('alt', 'ภาพทดสอบสอง')
    await expect(gallery.locator('.project-gallery-caption')).toHaveText('คำบรรยายสอง')
    await gallery.getByRole('button', { name: 'ดูภาพที่ 3' }).click()
    await expect(preview).toHaveAttribute('alt', 'ภาพทดสอบที่โหลดไม่ได้')
    await expect(gallery.getByRole('status')).toHaveText('ไม่สามารถแสดงภาพนี้ได้')
    await expect(preview).toBeHidden()
    await expect(gallery.getByRole('button', { name: 'ขยายภาพ' })).toBeDisabled()
    await gallery.getByRole('button', { name: 'ภาพถัดไป' }).click()
    await expect(preview).toHaveAttribute('alt', 'ภาพทดสอบหนึ่ง')
    await expect(gallery.getByRole('button', { name: 'ดูภาพที่ 1' })).toHaveAttribute('aria-pressed', 'true')
    await expect(gallery.getByRole('button', { name: 'ขยายภาพ' })).toBeEnabled()
  })

  for (const [width, colorScheme] of [[360, 'light'], [1440, 'dark']] as const) {
    test(`TC-003.10 gallery fits ${width}px in ${colorScheme} with reduced motion`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await injectGalleryData(page, [
        { src: '/test-images/a.svg', alt: 'ภาพแรก' },
        { src: '/test-images/b.svg', alt: 'ภาพที่สอง' },
      ])
      await page.goto(`${dev}/?project=flowcast`)
      const detail = page.locator('.project-dialog')
      await expect(detail).toHaveCSS('background-color', colorScheme === 'dark' ? 'rgb(40, 40, 40)' : 'rgb(251, 241, 199)')
      await expect(detail.locator('.project-gallery-preview')).toHaveCSS('object-fit', 'contain')
      await detail.getByRole('button', { name: 'ขยายภาพ' }).click()
      const viewer = page.locator('.project-image-dialog')
      await viewer.getByRole('button', { name: 'ภาพก่อนหน้า' }).click()
      await expect(viewer.getByRole('img', { name: 'ภาพที่สอง' })).toBeVisible()
      await viewer.getByRole('button', { name: 'ภาพถัดไป' }).click()
      await expect(viewer.getByRole('img', { name: 'ภาพแรก' })).toBeVisible()
      for (const panel of [detail, viewer]) {
        expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().width <= innerWidth)).toBe(true)
        await expect(panel).toHaveCSS('animation-name', 'none')
      }
      await viewer.getByRole('button', { name: 'ปิดภาพขยาย' }).click()
      await expect(detail).toBeVisible()
    })
  }

  test('TC-003.12 preserves project identities and supplied categories', () => {
    expect(projects.map(project => project.slug)).toEqual(slugs)
    expect(projects.map(project => project.category)).toEqual([
      'Enterprise Information & Operations Hub',
      'Real Estate Management & Marketing Platform',
      'Campus Transit Tracking System',
      'Location-based Facial Recognition System',
    ])
  })

  test('TC-003.11 keeps case study and favicon assets healthy on dev and preview', async ({ request }) => {
    for (const origin of ['http://127.0.0.1:4177', dev]) {
      const [htmlResponse, faviconResponse] = await Promise.all([
        request.get(origin),
        request.get(`${origin}/favicon.svg`),
      ])
      expect(htmlResponse.ok()).toBeTruthy()
      const html = await htmlResponse.text()
      for (const name of names) expect(html).toContain(name)
      for (const id of ['work', 'skills', 'contact']) expect(html).toContain(`id="${id}"`)
      expect(faviconResponse.ok()).toBeTruthy()
      expect(await faviconResponse.text()).toContain('<svg')
    }
  })
})
