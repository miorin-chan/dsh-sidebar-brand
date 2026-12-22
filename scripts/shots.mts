import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { bySel, click, openPluginDetail, pointerAway, returnToConversation, type Pilot } from '@miorin/dsh-plugin-shots'

// An invented 106 × 24 PNG wordmark, fed to the real upload input as a user-supplied image.
const atlas = 'iVBORw0KGgoAAAANSUhEUgAAAGoAAAAYCAYAAAASy2hdAAAAuklEQVR42u3ZMQ6AIBBEUW5q5f17GqwoUcMOS0b/JpbiOi+KQikURW2s82iNFAyQ+kEaBkhgGSEpsWbGvuvpaQzFPUTymOk5PKgCC6hgP2/DUN1sJMhIUFk9L5k6RiC16rCAWojUDwUWUIuRVFhAJSApsJTz3y4o5YfQMqQoFlCTfex+or7+6pP2wxxlAsVXnxEU/1FGUH9amVAsP82cm/JfpbgAUEkrFWx1mGx1kIoBFmkYYJECRQ3qAitCAsz5OhnSAAAAAElFTkSuQmCC'
const source = `data:image/png;base64,${atlas}`
const settings = '[data-dsh-brand-settings]'
const picker = `${settings} input[type="file"]`
const brand = 'img[data-dsh-brand-name="image"]'
let fixtureFile: string | undefined

export default {
  locales: ['zh', 'en'],
  async seed({ home }) {
    fixtureFile = join(home, 'atlas-wordmark.png')
    await writeFile(fixtureFile, Buffer.from(atlas, 'base64'), { flag: 'wx' })
  },
  scenes: [{
    id: 'main',
    async capture(page, { locale, pick }) {
      await openPluginDetail(page, 'sidebar-brand', locale)
      await page.waitFor(`Boolean(${bySel(picker)})`)
      assert.ok(fixtureFile, 'Expected the disposable wordmark fixture')
      await page.session.send('DOM.enable')
      const { result: tree } = await page.session.send('DOM.getDocument') as { result: { root: { nodeId: number } } }
      const { result: input } = await page.session.send('DOM.querySelector', {
        nodeId: tree.root.nodeId, selector: picker,
      }) as { result: { nodeId: number } }
      assert.ok(input.nodeId, 'Expected the real file input')
      await page.session.send('DOM.setFileInputFiles', { nodeId: input.nodeId, files: [fixtureFile] })
      await page.waitFor(`(${bySel(`${settings} img.dsh-sb-preview-img`)})?.naturalWidth === 106`)
      await returnToConversation(page, locale)
      const toggle = bySel('button[data-sidebar-toggle]')
      await click(page, toggle, 'Collapse the native left sidebar')
      await pointerAway(page)
      const collapsed = await page.waitFor(`(() => {
        const button = ${toggle}
        const icon = button?.querySelector('img[data-dsh-brand-mark="image"]')
        const label = button?.getAttribute('aria-label')
        if (label !== ${JSON.stringify(pick('打开侧边栏', 'Open sidebar'))} || !icon?.checkVisibility() || icon.currentSrc !== ${JSON.stringify(source)}) return false
        return { markMode: icon.dataset.dshBrandMark, sidebarToggle: label }
      })()`)
      await click(page, toggle, 'Reopen the native left sidebar')
      await pointerAway(page)
      const finder = `(${bySel(brand)})?.closest('[data-window-drag]')`
      const witness = await page.waitFor(`(() => {
        const image = ${bySel(brand)}
        const button = ${toggle}
        const top = ${finder}
        if (!top || !image?.checkVisibility() || image.naturalHeight !== 24 || image.currentSrc !== ${JSON.stringify(source)}
          || button?.getAttribute('aria-label') !== ${JSON.stringify(pick('收起侧边栏', 'Collapse sidebar'))}) return false
        return { nameMode: image.dataset.dshBrandName, uploadedImage: [image.naturalWidth, image.naturalHeight],
          sidebarToggle: button.getAttribute('aria-label') }
      })()`)
      return { finder, padding: 0, witness: { collapsed, expanded: witness } }
    },
  }],
} satisfies Pilot
