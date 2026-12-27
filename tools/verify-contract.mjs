// SPDX-License-Identifier: AGPL-3.0-only
// Run from a checkout next to PartScope after installing its workspace dependencies.
import { strict as assert } from 'node:assert'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { discover, root, unpack, readSource, digest } from './source.mjs'
import { publishModel } from './catalog.mjs'
const checkout = resolve(process.env.PARTSCOPE_APP || join(root, '../PartScope'))
const { inspect } = await import(pathToFileURL(join(checkout, 'packages/store/src/inspect.ts')))
const work = mkdtempSync(join(tmpdir(), 'partscope-contract-'))
let count = 0
try {
  for (const item of discover()) {
    const { doc } = item,
      dir = join(work, doc.id)
    try {
      unpack(item, dir)
      const record = await inspect(dir)
      assert.deepEqual(record.privateExtras, {})
      const { product } = publishModel(readSource(item), (body, ext) => './objects/' + digest(body) + ext, 1)
      const squash = (data) =>
        JSON.parse(
          JSON.stringify(data, (_k, v) =>
            typeof v === 'string' && /^\.\x2f(?:objects|models)\//.test(v) ? '<asset>' : v,
          ),
        )
      delete product.installOrder
      delete product._bundle.credits
      assert.deepEqual(squash(product), squash(record.product))
      count++
    } catch (error) {
      throw Error(doc.id + ' failed the application import contract: ' + error.message.slice(0, 520))
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true })
}
console.log('Verified import and catalog equivalence for ' + count + ' models.')
