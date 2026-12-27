// SPDX-License-Identifier: AGPL-3.0-only
// Turn a sealed, public application package into a reviewable model directory.
// The input is never edited. Import only after confirming redistribution rights.
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'
import {
  root,
  requireThat,
  checkPath,
  checkHeader,
  put,
  serialize,
  pack,
  readSource,
  unpack,
} from './source.mjs'
const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    author: { type: 'string' },
    changes: { type: 'string' },
    license: { type: 'string' },
    out: { type: 'string' },
    credit: { type: 'string', multiple: true },
  },
})
requireThat(
  positionals.length === 1 &&
    values.author?.trim() &&
    values.changes?.trim() &&
    values.license === 'CC-BY-SA-4.0',
  'npm run import -- <sealed-folder> --author "Public name" --changes "Description" --license CC-BY-SA-4.0 [--credit "..."] [--out review-root]',
)
const checkout = resolve(process.env.PARTSCOPE_APP || join(root, '../PartScope'))
requireThat(
  existsSync(join(checkout, 'packages/store/src/inspect.ts')),
  'Install the neighboring PartScope checkout or set PARTSCOPE_APP',
)
const { inspect } = await import(pathToFileURL(join(checkout, 'packages/store/src/inspect.ts')))
const folder = resolve(positionals[0])
const inspected = await inspect(folder)
const { manifest, product, privateExtras } = inspected
requireThat(
  !Object.keys(privateExtras).length && manifest.scope === 'public',
  'Only sealed public packages without private extras may be imported',
)
const working = mkdtempSync(join(tmpdir(), 'partscope-import-'))
const dir = join(working, 'input')
try {
  const contents = new Map()
  for (const f of manifest.files) {
    const name = checkPath(f.path)
    requireThat(!['manifest.json', 'model.json'].includes(name), 'Reserved file')
    const data = readFileSync(join(folder, name))
    requireThat(data.length === f.bytes, 'File size changed after inspection')
    contents.set(name, data)
  }
  const read = (p) => JSON.parse(contents.get(p))
  const e = manifest.entries
  const card = read(e.catalog)
  // The local reader synthesizes default camera and picking metadata for a
  // standard GLB. Store it explicitly so the independent registry agrees.
  if (manifest.adapter === 'glb' && !card.assembly && !card.profile) {
    const { scene, detail, assembly } = product
    requireThat(scene && assembly && detail, 'No application display profile')
    Object.assign(card, { scene, detail, assembly })
    card.data.atlas = true
    contents.set(e.catalog, serialize(card))
  }
  const credit = contents.has('credits.json')
    ? read('credits.json')
    : {
        license: values.license,
        authors: [],
        changes: [],
        thirdParty: [],
        source:
          'https://github.com/PartScope/PartScope-Models/tree/main/models/' +
          manifest.category +
          '/' +
          manifest.id,
      }
  requireThat(credit.license === values.license, 'An existing license cannot be changed by import')
  credit.authors = [...new Set([...credit.authors, values.author.trim()])]
  credit.changes.push(values.changes.trim())
  credit.thirdParty.push(...(values.credit || []))
  contents.set('credits.json', serialize(credit))
  const notice = 'licenses/NOTICE.txt'
  contents.set(
    notice,
    Buffer.from(
      [
        contents.get(notice)?.toString('utf8').trimEnd(),
        manifest.name + ' — ' + credit.authors.join(', '),
        credit.source,
        'CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/',
        values.changes.trim(),
        ...(values.credit || []),
      ]
        .filter(Boolean)
        .join('\n') + '\n',
    ),
  )
  const license = 'licenses/CC-BY-SA-4.0.txt'
  if (!contents.has(license)) contents.set(license, readFileSync(join(root, 'LICENSE')))
  for (const [name, bytes] of contents) put(join(dir, name), bytes)
  manifest.files = Array.from(contents, ([path, data]) => ({ path, bytes: data.length }))
  put(join(dir, 'manifest.json'), serialize(manifest))
  const result = pack(dir, join(working, 'prepared'))
  const doc = JSON.parse(readFileSync(join(result, 'model.json')))
  checkHeader(doc)
  const item = { doc, folder: result }
  const review = join(working, 'verify')
  unpack(item, review)
  await inspect(review)
  const target = join(resolve(values.out || join(root, 'edits', 'prepared')), doc.category, doc.id)
  requireThat(!existsSync(target), 'Review target already exists: ' + target)
  for (const key of [...Object.keys(doc.sha256), 'model.json'])
    put(join(target, key), readFileSync(join(result, key)))
  readSource({ doc, folder: target })
  console.log('Review the license, attribution, sources and geometry before committing:', target)
} finally {
  rmSync(working, { recursive: true, force: true })
}
