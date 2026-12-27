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
  const { entries, details, sizes } = build(subset, dir)
  const page = readFileSync(join(dir, 'index.html'), 'utf8')
  assert.equal(page.match(/<article>/g)?.length, entries.length)
  assert.ok(readFileSync(join(dir, 'directory.css')).length > 0)
  const products = JSON.parse(gunzipSync(readFileSync(join(dir, details))))
  assert.equal(products.length, subset.length)
  const all = new Set([details])
  for (const [i, entry] of entries.entries()) {
    assert.equal(entry.id, products[i].id)
    assert.equal(entry.version, products[i]._bundle.version)
    assert.ok(entry.resources.includes(entry.cover))
    assert.ok(entry.resources.includes(entry.credits))
    assert.ok(page.includes('href="https://partscope-app.pages.dev/#' + entry.id + '"'))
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
