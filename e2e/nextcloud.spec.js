import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'

const URL = 'http://localhost:8089', FOLDER = `Survey ${Date.now()}`
const auth = { Authorization: `Basic ${Buffer.from('anna:cave-viewer-anna').toString('base64')}`, 'OCS-APIRequest': 'true' }
const dav = (path) => `${URL}/remote.php/dav/files/anna/${path.split('/').map(encodeURIComponent).join('/')}`
const fixture = (ending) => readFileSync(new globalThis.URL(`fixtures/Maulwurfstunnel_Seitengang.${ending}`, import.meta.url))
const put = async (name, body) => expect((await fetch(dav(`${FOLDER}/${name}`), { method: 'PUT', headers: auth, body })).status).toBe(201)

const viewer = (page) => page.getByRole('dialog', { name: /^Cave Viewer/ })
const info = (page) => page.frameLocator('iframe[title="Cave Viewer"]').locator('#info')
const open = (page, name) => page.getByRole('button', { name: `Open in Cave Viewer: ${name}` }).click()
/** Collects what the page complains about: errors, and what Nextcloud's security policy blocks. */
const complaints = (page) => {
  const out = []
  page.on('pageerror', (e) => out.push(e.message))
  page.on('console', (m) => {
    // Nextcloud's own on public pages, and Firefox saying which of two equal rules about frames it follows.
    if (/preview-service-worker|Ignoring .x-frame-options/.test(m.text())) return
    if (/Content.Security.Policy|cave-viewer:/i.test(m.text())) out.push(m.text())
  })
  return out
}
const signIn = async (page) => {
  await page.goto('/index.php/login')
  await page.locator('input[name=user]').fill('anna')
  await page.locator('input[name=password]').fill('cave-viewer-anna')
  await page.locator('button[type=submit]').first().click()
  await page.waitForURL((u) => !u.pathname.includes('login'))
  await page.goto(`/index.php/apps/files/?dir=/${encodeURIComponent(FOLDER)}`)
}

test.beforeAll(async () => {
  expect((await fetch(dav(FOLDER), { method: 'MKCOL', headers: auth })).status).toBe(201)
  await put('Höhle #1.3d', fixture('3d'))
  await put('Tunnel.LOX', fixture('lox'))
  await put('Broken.3d', 'no survey')
  await put('Notes.txt', 'text')
})
test.afterAll(async () => { await fetch(dav(FOLDER), { method: 'DELETE', headers: auth }) })

test('a click opens a survey, and closing it leads back to the folder', async ({ page }) => {
  const errors = complaints(page)
  await signIn(page)
  await open(page, 'Höhle #1.3d')
  await expect(viewer(page)).toContainText('Höhle #1.3d')
  await expect(info(page)).toContainText(/\d+ stations, \d+ legs/)
  await expect(viewer(page).getByRole('status')).toHaveCount(0)
  await viewer(page).getByRole('button', { name: 'Close' }).click()
  await expect(viewer(page)).toHaveCount(0)
  await expect(page).toHaveURL(new RegExp(encodeURIComponent(FOLDER)))

  // Another one, closed with the browser's Back.
  await open(page, 'Tunnel.LOX')
  await expect(info(page)).toContainText(/\d+ stations, \d+ legs/)
  await page.goBack()
  await expect(viewer(page)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Open in Cave Viewer: Tunnel.LOX' })).toBeVisible()
  expect(errors).toEqual([])
})

test('cave walls are worked out in the background worker', async ({ page }) => {
  const errors = complaints(page)
  await signIn(page)
  await open(page, 'Tunnel.LOX')
  await expect(info(page)).toContainText('stations')
  const worker = page.waitForEvent('worker')
  await page.frameLocator('iframe[title="Cave Viewer"]').getByText('Walls', { exact: true }).click()
  await worker
  await expect(page.frameLocator('iframe[title="Cave Viewer"]').getByText('building')).toHaveCount(0)
  await page.screenshot({ path: 'test-results/walls.png' })
  expect(errors).toEqual([])
})

test('says what is wrong with a file that cannot be opened', async ({ page }) => {
  await signIn(page)
  await open(page, 'Broken.3d')
  await expect(info(page)).toContainText('Could not open Broken.3d')
  await viewer(page).getByRole('button', { name: 'Close' }).click()
  // Gone since the list was read.
  await page.route((u) => u.pathname.endsWith('.LOX'), (r) => r.fulfill({ status: 404 }))
  await open(page, 'Tunnel.LOX')
  await expect(viewer(page).getByRole('alert')).toContainText('no longer there')
})

test('people without an account open surveys behind a public link', async ({ page }) => {
  const share = async (path) => {
    const r = await fetch(`${URL}/ocs/v2.php/apps/files_sharing/api/v1/shares?format=json`, { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ path: `/${path}`, shareType: 3 }) })
    return (await r.json()).ocs.data.url
  }
  const errors = complaints(page)
  await page.goto(await share(FOLDER))
  await open(page, 'Höhle #1.3d')
  await expect(info(page)).toContainText(/\d+ stations, \d+ legs/)
  // A link to a single file opens it at once.
  await page.goto(await share(`${FOLDER}/Tunnel.LOX`))
  await expect(viewer(page)).toContainText('Tunnel.LOX')
  await expect(info(page)).toContainText(/\d+ stations, \d+ legs/)
  await viewer(page).getByRole('button', { name: 'Close' }).click()
  await expect(viewer(page)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Open in Cave Viewer: Tunnel.LOX' })).toBeVisible()
  expect(errors).toEqual([])
})
