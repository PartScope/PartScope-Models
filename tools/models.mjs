// SPDX-License-Identifier: AGPL-3.0-only
import {
  createReadStream,
  createWriteStream,
  existsSync,
  mkdirSync,
  mkdtempSync,
  renameSync,
  rmSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { pipeline } from 'node:stream/promises'
import { ZipFile } from 'yazl'
import { root, readSource, discover, requireThat, serialize, pack, unpack, put } from './source.mjs'
import { build } from './catalog.mjs'

async function bundle(item, target) {
  const { manifest, files } = readSource(item)
  const base = manifest.id + '-' + manifest.version + '.psmodel'
  const path = join(target, base)
  const zip = new ZipFile()
  const work = pipeline(zip.outputStream, createWriteStream(path + '.tmp', { flags: 'wx' }))
  const opts = { mtime: new Date('2000-01-01T00:00:00Z'), forceDosTimestamp: true, mode: 0o100644 }
  zip.addBuffer(serialize(manifest), 'manifest.json', opts)
  for (const [name, record] of files) zip.addBuffer(record.raw, name, opts)
  zip.end()
  await work
  renameSync(path + '.tmp', path)
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk)
  console.log(base)
  return hash.digest('hex') + '  ' + base
}

const [command, id, output] = process.argv.slice(2)
if (command === 'pack') {
  requireThat(id, 'npm run pack -- <package-dir> [destination-root]')
  console.log(pack(id, output ? resolve(output) : join(root, 'edits', 'prepared')))
} else {
  const all = discover()
  const selected = id ? all.filter((v) => v.doc.id === id) : all
  requireThat(selected.length, 'Unknown model id: ' + id)
  if (command === 'list') {
    for (const { doc: m } of selected) console.log([m.id, m.category, m.version, m.brand, m.name].join('\t'))
  } else if (command === 'verify') {
    for (const item of selected) {
      try {
        readSource(item)
      } catch (error) {
        throw Error(item.doc.id + ': ' + error.message, { cause: error })
      }
    }
    console.log('Verified ' + selected.length + ' public packages.')
  } else if (command === 'build') {
    requireThat(!id, 'Publish a complete index. Use verify for individual models.')
    const dir = mkdtempSync(join(root, '.build-'))
    const dist = join(root, 'dist')
    try {
      build(all, dir)
      if (existsSync(dist)) rmSync(dist, { recursive: true, force: true })
      renameSync(dir, dist)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  } else if (command === 'unpack') {
    requireThat(id, 'npm run unpack -- <id> [new-directory]')
    const dir = output ? resolve(output) : join(root, 'edits', id)
    unpack(selected[0], dir)
    console.log(dir)
  } else if (command === 'bundle') {
    const dir = join(root, 'packages')
    mkdirSync(dir, { recursive: true })
    const hashes = []
    for (const item of selected) hashes.push(await bundle(item, dir))
    put(join(dir, id ? id + '.sha256' : 'SHA256SUMS'), hashes.join('\n') + '\n')
  } else throw Error('Expected list, verify, build, pack, unpack, or bundle')
}
