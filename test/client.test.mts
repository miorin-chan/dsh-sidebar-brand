import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  assertEightLocaleParity,
  createTestContext,
  installDomEnvironment,
  loadClientBundle,
} from '@miorin/dsh-plugin-test-kit'
import { chooseImage, imagePreference } from '../src/client/image.ts'

const BRAND = '@miorin/dsh-sidebar-brand'
const ATLAS = '@miorin/dsh-atlas-visual'
const loaded = loadClientBundle(new URL('../client.js', import.meta.url), {
  expectedId: BRAND,
})

const brandRow = (enabled: boolean) => ({
  entryId: 'include:dsh-sidebar-brand', patchId: 'dsh-sidebar-brand', moduleName: BRAND,
  enabled, fiberPhase: enabled ? 'active' : null,
})

for (const bundleName of [BRAND, ATLAS]) {
  test(`${bundleName}: follows the brand row through disable, re-enable and bundle removal`, async () => {
    const dom = installDomEnvironment({ fromUrl: import.meta.url })
    const otherRow = { ...brandRow(true), entryId: 'include:other', patchId: 'other', moduleName: '@miorin/other' }
    let brand: ReturnType<typeof brandRow> | undefined = brandRow(true)
    let listener: (() => void) | undefined
    const ctx = createTestContext({
      services: {
        remote: {
          $on(event: string, callback: () => void) {
            assert.equal(event, 'plugin-manager/changed')
            listener = callback
            return () => { listener = undefined }
          },
          pluginManager: {
            listPlugins: async () => ({ ok: true, value: brand ? [otherRow, brand] : [otherRow] }),
            // The bundle stays selected when just the row is disabled. Under Atlas there is no standalone bundle.
            listBundles: async () => ({ ok: true, value: [{ name: bundleName, enabled: brand !== undefined }] }),
          },
        },
      },
    })
    const change = async (row: typeof brand) => {
      brand = row
      assert.ok(listener)
      listener()
      await Promise.resolve()
    }
    const counts = () => [ctx.slots.size, document.head.querySelectorAll('style').length, ctx.locale.namespaceCount]

    try {
      assert.deepEqual(loaded.plugin.inject, ['slots', 'locale', 'remote', 'remote:pluginManager'])
      loaded.plugin.apply(ctx)
      await Promise.resolve()
      assert.deepEqual(
        [
          ctx.slots.get('sidebar.brand.mark')?.options,
          ctx.slots.get('sidebar.brand.name')?.options,
          ctx.slots.get('plugins.bundle.config')?.options,
        ],
        [
          { name: 'sidebar.brand.mark', priority: -10 },
          { name: 'sidebar.brand.name', priority: -10 },
          { name: 'plugins.bundle.config', key: BRAND, locale: 'dsh-sidebar-brand' },
        ],
      )
      const labels = ctx.locale.getNamespace('dsh-sidebar-brand')
      assertEightLocaleParity(labels)
      for (const [locale, { unsupportedType, tooLarge, unreadable, saveError }] of Object.entries(labels)) {
        const messages = [unsupportedType, tooLarge, unreadable, saveError]
        assert.ok(messages.every(Boolean), locale)
        assert.equal(new Set(messages).size, messages.length, `${locale} names each failure separately`)
      }
      assert.deepEqual(counts(), [3, 1, 1])
      await change(brandRow(false))
      assert.deepEqual(counts(), [0, 0, 0])
      await change(brandRow(true))
      assert.deepEqual(counts(), [3, 1, 1])
      await change(undefined)
      assert.deepEqual(counts(), [0, 0, 0])
      const pending = change(brandRow(true))
      ctx.disposeSync()
      await pending
      assert.deepEqual(counts(), [0, 0, 0])
      ctx.assertClean()
      assert.equal(listener, undefined)
    } finally {
      dom.restore()
    }
  })
}

test('settings page renders card layout, native primitives, preview, and clear action', () => {
  const dom = installDomEnvironment({ fromUrl: import.meta.url })
  const roots = loaded.createRootManager()
  const ctx = createTestContext({
    services: {
      remote: {
        $on: () => () => {},
        pluginManager: { listPlugins: async () => ({ ok: true, value: [] }) },
      },
    },
  })
  try {
    loaded.plugin.apply(ctx)
    const entry = ctx.slots.require('plugins.bundle.config')

    const summary = roots.mountSlot(entry, { ownerProps: { view: 'summary', t: String } })
    assert.equal(summary.container.innerHTML, '')
    summary.unmount()

    const page = roots.mountSlot(entry, { ownerProps: { view: 'page', t: String } })
    const panel = page.container.querySelector('[data-dsh-brand-settings]')
    assert.ok(panel)
    const styleEl = page.container.querySelector('style')
    assert.ok(styleEl)
    const cssText = styleEl.textContent ?? ''
    assert.match(cssText, /@media \(hover: hover\)/)
    assert.match(cssText, /--dsw-focus-ring-color/)
    assert.match(cssText, /@container \(max-width: 440px\)/)
    assert.match(cssText, /\[data-dsh-aggregate-member\]/)
    assert.equal(page.container.querySelectorAll('input[type="file"]').length, 1)
    assert.equal(page.container.querySelectorAll('button').length, 1)
    assert.ok(!page.container.querySelector('img'))

    const image = 'data:image/png;base64,YQ=='
    dom.localStorage.setItem('dsh.sidebar-brand.image', image)
    roots.act(() => {
      dom.dispatchStorageEvent({ key: 'dsh.sidebar-brand.image', newValue: image })
    })
    assert.equal(page.container.querySelectorAll('img').length, 1)
    const buttons = page.container.querySelectorAll('button')
    assert.equal(buttons.length, 2)
    assert.equal(buttons[1].className, 'knobs-danger')

    roots.unmountAll()
    ctx.disposeSync()
    ctx.assertClean()
  } finally {
    roots.unmountAll()
    dom.restore()
  }
})

test('accepts a decodable image and names why any other file is rejected', async () => {
  const svg = new Blob(['<svg/>'], { type: 'image/svg+xml' })
  const src = 'data:image/svg+xml;base64,PHN2Zy8+'
  assert.deepEqual(await chooseImage(svg, async (url) => { assert.equal(url, src) }), { ok: true, src })
  const full = new Blob([new Uint8Array(1024 * 1024)], { type: 'image/png' })
  assert.equal((await chooseImage(full, async () => {})).ok, true)
  assert.deepEqual(await chooseImage(svg, async () => { throw new Error('decode failed') }), { ok: false, reason: 'unreadable' })

  const oversized = new Uint8Array(1024 * 1024 + 1)
  for (const [file, reason] of [
    [new Blob(['<svg/>'], { type: 'text/html' }), 'unsupportedType'],
    [new Blob([oversized], { type: '' }), 'unsupportedType'],
    [new Blob([oversized], { type: 'image/png' }), 'tooLarge'],
    [new Blob([], { type: 'image/png' }), 'unreadable'],
  ] as const) {
    let decoded = false
    assert.deepEqual(await chooseImage(file, async () => { decoded = true }), { ok: false, reason })
    assert.equal(decoded, false)
  }
})

test('persists, observes and clears the local choice while rejecting corrupt storage', () => {
  const storage = new Map<string, string>()
  const bus = new EventTarget()
  let blocked = false
  const browser = Object.assign(bus, { localStorage: {
    getItem: (key) => storage.get(key) ?? null,
    setItem(key, value) { if (blocked) throw new Error('quota'); storage.set(key, value) },
    removeItem: (key) => storage.delete(key),
  } }) as unknown as Window
  const preference = imagePreference(browser)
  let updates = 0
  const unsubscribe = preference.subscribe(() => { updates++ })
  const image = 'data:image/png;base64,YQ=='
  assert.equal(preference.read(), null)
  assert.equal(preference.write(image), true)
  assert.equal(imagePreference(browser).read(), image)
  blocked = true
  assert.equal(preference.write('data:image/gif;base64,Yg=='), false)
  assert.equal(preference.read(), image)
  assert.equal(preference.write(null), true)
  assert.equal(updates, 2)
  unsubscribe()
  storage.set('dsh.sidebar-brand.image', 'https://example.test/image.png')
  assert.equal(preference.read(), null)
  assert.equal(updates, 2)
})
