// SPDX-License-Identifier: AGPL-3.0-only
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { root, requireThat, discover } from './source.mjs'
const app = resolve(process.env.PARTSCOPE_APP || join(root, '../PartScope'))
const dir = mkdtempSync(join(tmpdir(), 'partscope-installed-'))
try {
  const packages = join(root, 'packages')
  const names = new Set(readdirSync(packages).filter((n) => n.endsWith('.psmodel')))
  const items = discover()
  requireThat(
    names.size === items.length &&
      items.every(({ doc }) => names.has(doc.id + '-' + doc.version + '.psmodel')),
    'Run npm run bundle in a fresh workspace before testing',
  )
  const run = (args) =>
    execFileSync(process.execPath, args, {
      cwd: app,
      stdio: 'inherit',
      env: { ...process.env, PS_MODELS: join(dir, 'library'), PARTSCOPE_LIBRARY: join(dir, 'workshop') },
    })
  run(['tools/cli/src/main.ts', 'install-all', packages])
  run(['tools/cli/src/main.ts', 'verify'])
  run([process.env.npm_execpath, 'run', 'test:viewer'])
} finally {
  rmSync(dir, { recursive: true, force: true })
}
