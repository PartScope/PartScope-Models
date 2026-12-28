// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import {
  discover,
  checkHeader,
  checkPath,
  checkJSON,
  readSource,
  unpack,
  pack,
  digest,
} from '../tools/source.mjs'
import { build } from '../tools/catalog.mjs'
import { card } from '../tools/directory.mjs'

function workspace(t) {
  const dir = mkdtempSync(join(tmpdir(), 'partscope-registry-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}
test('local, executable, unbound and traversal paths cannot enter the registry', () => {
  for (const path of [
    '../file.json',
    '/foo.json',
    'a/../../x.webp',
    'private/key.json',
    'x\\z.glb',
    'c:/secret.json',
    'file.js',
    'con.json',
    '.env',
    'tmp/foo.glb?x',
  ])
    assert.throws(() => checkPath(path))
  const keys = new Set(['cover.webp'])
  checkJSON(['pkg:/cover.webp', 'https://example.org/board'], keys)
  for (const path of [
    'pkg:/private/a.jpg',
    'pkg:/missing.json',
    'file:///etc/passwd',
    'https://localhost/api',
    'javascript:alert(1)',
    'https://example.org/?token=abc',
  ])
    assert.throws(() => checkJSON({ inner: [path] }, keys))
  assert.throws(() => checkJSON(JSON.parse('{"__proto__":{}}'), keys))
  const sample = discover()[0].doc
  for (const override of [
    { scope: 'local' },
    { id: '../a' },
    { id: 'constructor' },
    { version: '1.x' },
    { entries: {} },
  ])
    assert.throws(() => checkHeader({ ...sample, ...override }))
})
test('unpack and repack preserve the model, detect edits and never overwrite an existing directory', (t) => {
  const root = workspace(t)
  const item = discover().find((a) => a.doc.adapter === 'workbench') || discover()[0]
  const from = join(root, 'edit')
  unpack(item, from)
  assert.throws(() => unpack(item, from))
  const folder = pack(from, join(root, 'review'))
  const doc = JSON.parse(readFileSync(join(folder, 'model.json')))
  const copy = readSource({ folder, doc })
  for (const [name, { raw }] of copy.files) assert.equal(digest(raw), digest(readFileSync(join(from, name))))
  assert.throws(() => pack(from, join(root, 'review')))
  writeFileSync(join(folder, doc.entries.catalog), '{}\n')
  assert.throws(() => readSource({ folder, doc }), /SHA-256 mismatch/)
})
test('registry lists only reachable, content-addressed resources and can be decoded without a server', (t) => {
  const dir = workspace(t)
  const items = discover()
  const subset = [...new Map(items.map((item) => [item.doc.adapter, item])).values()]
  const { entries, details, sizes, locales } = build(subset, dir)
  const page = readFileSync(join(dir, 'index.html'), 'utf8')
  const chinese = readFileSync(join(dir, 'zh.html'), 'utf8')
  assert.match(page, /<html lang="en">/)
  assert.match(chinese, /<html lang="zh-CN">/)
  assert.ok(page.includes('Report a model issue') && chinese.includes('反馈模型问题'))
  assert.ok(page.includes('hreflang="zh-CN"') && chinese.includes('hreflang="en"'))
  assert.ok(!page.includes('template=video.') && !chinese.includes('template=video.'))
  for (const sheet of [page, chinese]) {
    const script = sheet.match(/<script>([^]*?)<\/script>/)[1]
    const hash = Buffer.from(digest(Buffer.from(script)), 'hex').toString('base64')
    assert.ok(readFileSync(join(dir, '_headers'), 'utf8').includes("script-src 'sha256-" + hash + "'"))
  }
  assert.equal(page.match(/<article>/g)?.length, entries.length)
  assert.ok(readFileSync(join(dir, 'directory.css')).length > 0)
  const products = JSON.parse(gunzipSync(readFileSync(join(dir, details))))
  assert.equal(products.length, subset.length)
  const all = new Set([details, ...Object.values(locales)])
  if (locales.en) {
    const copy = JSON.parse(gunzipSync(readFileSync(join(dir, locales.en))))
    const source = new Set()
    JSON.parse(JSON.stringify(products), (_, item) => {
      if (typeof item === 'string') source.add(item)
      return item
    })
    assert.equal(new Map(copy).size, copy.length)
    assert.ok(copy.length > 0)
    for (const [label, translation] of copy) {
      assert.ok(source.has(label))
      assert.ok(typeof translation === 'string' && translation.trim().length > 0)
    }
  }
  for (const [i, entry] of entries.entries()) {
    assert.equal(entry.id, products[i].id)
    assert.equal(entry.version, products[i]._bundle.version)
    assert.ok(entry.resources.includes(entry.cover))
    assert.ok(entry.resources.includes(entry.credits))
    assert.ok(page.includes('href="https://partscope.madtom.us/?lang=en#' + entry.id + '"'))
    assert.ok(chinese.includes('href="https://partscope.madtom.us/?lang=zh-CN#' + entry.id + '"'))
    assert.ok(page.includes('href="#' + entry.category + '"'))
    assert.ok(page.includes('/tree/main/models/' + entry.category + '/' + entry.id + '"'))
    assert.ok(page.includes('href="' + entry.credits + '"'))
    assert.ok(page.includes('src="' + entry.cover + '"'))
    for (const url of entry.resources) all.add(url)
  }
  assert.deepEqual([...all].sort(), Object.keys(sizes).sort())
  for (const url of all) {
    const data = readFileSync(join(dir, url))
    assert.ok(url.startsWith('./objects/' + digest(data) + '.'))
    assert.equal(data.length, sizes[url])
  }
  assert.equal(JSON.stringify(products).includes('pkg:/'), false)
})
test('on-demand package inspection labels are included in the English catalog', (t) => {
  const dir = workspace(t)
  const gpu = discover().find((item) => item.doc.id === 'zephyr-rtx-4070-itx')
  const { locales, details } = build([gpu], dir)
  const [product] = JSON.parse(gunzipSync(readFileSync(join(dir, details))))
  assert.ok(product._bundle.viewerLabels.includes('功率级与控制器'))
  const labels = new Map(JSON.parse(gunzipSync(readFileSync(join(dir, locales.en)))))
  assert.equal(labels.get('功率级与控制器'), 'Power stages and controllers')
})
test('HYDRO Ti PRO has a signed intake rotor in both assembly and viewer', (t) => {
  const item = discover().find((i) => i.doc.id === 'fsp-hydro-ti-pro-1000w')
  if (!item) return t.skip('Power supply outside sparse checkout')
  const { files, manifest } = readSource(item)
  const { data } = JSON.parse(files.get(manifest.entries.viewer).raw)
  const { info } = JSON.parse(files.get(manifest.entries.assembly).raw)
  assert.deepEqual(data.rotors, info.rotors)
  assert.equal(info.rotors.length, 1)
  const [rotor] = info.rotors
  assert.deepEqual(rotor.ids, ['fan-rotor'])
  assert.deepEqual(rotor.axis, [0, 0, 1])
  // The high edge of the blade leads towards increasing azimuth at the +Z grille.
  assert.equal(rotor.sign, 1)
  const [u, v] = data.shafts['fan-rotor']
  assert.ok(Math.abs(rotor.center[0] - (u - data.dimensions.width / 2)) < 0.001)
  assert.ok(Math.abs(rotor.center[1] - (data.dimensions.height / 2 - v)) < 0.001)
})
test('the model directory treats contributed product names as plain text', () => {
  const html = card({
    category: 'cpu',
    id: 'fixture',
    name: 'A & B <img src=x>',
    brand: 'A"\'B',
    version: '2.0.0',
    cover: './objects/preview.webp',
    credits: './objects/credits.json',
  })
  assert.ok(html.includes('A &amp; B &lt;img src=x&gt;'))
  assert.ok(html.includes('A&quot;&#39;B'))
  assert.equal(html.match(/<img /g)?.length, 1)
})
