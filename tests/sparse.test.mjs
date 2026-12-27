// SPDX-License-Identifier: AGPL-3.0-only
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { root } from '../tools/source.mjs'

test('a single-model checkout can unpack and bundle without the website locales', (t) => {
  // Keep the copy under the project so it shares installed npm dependencies.
  const cwd = mkdtempSync(join(root, '.build-sparse-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  for (const path of ['tools', 'models/cooler/nh-c14s']) {
    cpSync(join(root, path), join(cwd, path), { recursive: true })
  }
  const run = (command) =>
    execFileSync(process.execPath, ['tools/models.mjs', command, 'nh-c14s'], { cwd, encoding: 'utf8' })
  assert.match(run('list'), /^nh-c14s\tcooler\t/)
  run('unpack')
  assert.ok(existsSync(join(cwd, 'edits', 'nh-c14s', 'manifest.json')))
  run('bundle')
  assert.ok(existsSync(join(cwd, 'packages', 'nh-c14s.sha256')))
})
