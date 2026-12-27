// SPDX-License-Identifier: AGPL-3.0-only
import { ZipFile } from 'yazl'
import { serialize } from './source.mjs'

export function modelArchive(manifest, files) {
  const zip = new ZipFile()
  // ZIP's DOS fields have no UTC offset. yazl writes local calendar fields,
  // so use the same wall-clock value in every timezone. No extra epoch field.
  const options = { mtime: new Date(2000, 0, 1), forceDosTimestamp: true, mode: 0o100644 }
  zip.addBuffer(serialize(manifest), 'manifest.json', options)
  for (const [name, record] of files) zip.addBuffer(record.raw, name, options)
  zip.end()
  return zip.outputStream
}
