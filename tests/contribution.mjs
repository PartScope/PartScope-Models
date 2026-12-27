// SPDX-License-Identifier: AGPL-3.0-only
// Exercise the contributor CLI with an application-created public GLB.
// No installed library or original hardware assets are needed.
import { strict as assert } from 'node:assert'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { root, readSource, unpack } from '../tools/source.mjs'

const app = resolve(process.env.PARTSCOPE_APP || join(root, '../PartScope'))
const { sample } = await import(pathToFileURL(join(app, 'tests/fixture.ts')))
const { inspect } = await import(pathToFileURL(join(app, 'packages/store/src/inspect.ts')))
const dir = mkdtempSync(join(tmpdir(), 'partscope-roundtrip-'))
try {
  const output = join(dir, 'review')
  const run = (input) =>
    spawnSync(
      process.execPath,
      [
        join(root, 'tools/import.mjs'),
        input,
        '--author',
        'Fixture Contributor',
        '--changes',
        'New GLB',
        '--credit',
        'Test credit',
        '--license',
        'CC-BY-SA-4.0',
        '--out',
        output,
      ],
      { encoding: 'utf8' },
    )
  const blocked = await sample(dir, { id: 'local-example', scope: 'local', privateMedia: true })
  const rejected = run(blocked)
  assert.notEqual(rejected.status, 0)
  assert.match(rejected.stderr, /Only sealed public packages/)
  assert.ok(!existsSync(output))
  const input = await sample(dir, { id: 'public-example' })
  const before = readFileSync(join(input, 'manifest.json'))
  const result = run(input)
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readFileSync(join(input, 'manifest.json')), before)
  const folder = join(output, 'cpu', 'public-example')
  const doc = JSON.parse(readFileSync(join(folder, 'model.json')))
  const item = { doc, folder }
  const { files } = readSource(item)
  assert.deepEqual(files.get('geometry/model.glb').raw, readFileSync(join(input, 'geometry/model.glb')))
  const credit = JSON.parse(files.get('credits.json').raw)
  assert.equal(credit.license, 'CC-BY-SA-4.0')
  assert.ok(credit.authors.includes('Fixture Contributor'))
  assert.ok(credit.thirdParty.includes('Test credit'))
  assert.ok(credit.changes.includes('New GLB'))
  const review = join(dir, 'unpacked')
  unpack(item, review)
  const { product, privateExtras } = await inspect(review)
  assert.deepEqual(privateExtras, {})
  assert.ok(product.modelUrl && product.assembly && product.detail && product.scene)
  assert.match(run(input).stderr, /Review target already exists/)
  console.log('Verified public GLB import, credits, private exclusion and overwrite refusal.')
} finally {
  rmSync(dir, { recursive: true, force: true })
}
