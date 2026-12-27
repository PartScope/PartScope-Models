// SPDX-License-Identifier: AGPL-3.0-only
// Preview the staged registry, not the live site. Use a disposable reader
// checkout because its dist-public directory will be built against localhost.
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { join, resolve, extname } from 'node:path'
import { requireThat, root } from '../tools/source.mjs'

const reader = process.env.PARTSCOPE_APP
requireThat(reader, 'Set PARTSCOPE_APP to a disposable PartScope checkout')
const app = resolve(reader)
const folder = join(root, 'dist')
const index = await readFile(join(folder, 'catalog.json'))
const objects = JSON.parse(index).sizes
const types = {
  '.webp': 'image/webp',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.json': 'application/json',
  '.txt': 'text/plain',
}
const server = createServer(async (req, res) => {
  const key = '.' + req.url
  if (
    req.method !== 'GET' ||
    (key !== './catalog.json' &&
      (!/^\.\/objects\/[a-f0-9]{64}\.[a-z0-9]+$/.test(key) || !Object.hasOwn(objects, key)))
  ) {
    res.writeHead(404).end()
    return
  }
  try {
    const bytes = key === './catalog.json' ? index : await readFile(join(folder, key))
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Content-Type': types[extname(key)] || 'application/octet-stream',
    })
    res.end(bytes)
  } catch {
    res.writeHead(404).end()
  }
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
try {
  const registry = 'http://127.0.0.1:' + server.address().port + '/catalog.json'
  for (const command of ['tools/build-cloud.mjs', 'tests/cloud.mjs']) {
    const child = spawn(process.execPath, [command], {
      cwd: app,
      stdio: 'inherit',
      env: { ...process.env, GITHUB_SHA: '', CF_PAGES_COMMIT_SHA: '', PARTSCOPE_CATALOG: registry },
    })
    const [code] = await once(child, 'close')
    requireThat(code === 0, command + ' exited with status ' + code)
  }
} finally {
  server.close()
}
