// SPDX-License-Identifier: AGPL-3.0-only
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import test from 'node:test'
import { root } from '../tools/source.mjs'

test('model package bytes agree across the publication and author timezones', () => {
  const build = (TZ) =>
    execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '--eval',
        `
      import { buffer } from 'node:stream/consumers'
      import { modelArchive } from './tools/archive.mjs'
      const files = new Map([['credits.json', { raw: Buffer.from('{}') }]])
      process.stdout.write(await buffer(modelArchive({id: 'test'}, files)))
    `,
      ],
      { cwd: root, env: { ...process.env, TZ } },
    )
  const release = build('UTC')
  assert.equal(release.readUInt32LE(0), 0x04034b50)
  assert.equal(release.readUInt16LE(10), 0)
  assert.deepEqual(build('Asia/Shanghai'), release)
  assert.deepEqual(build('America/Los_Angeles'), release)
})
