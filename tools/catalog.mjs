// SPDX-License-Identifier: AGPL-3.0-only
import { directory, scriptPolicy } from './directory.mjs'
import { collectLabels, englishText } from './translations.mjs'
import { gzipSync } from 'node:zlib'
import { join, extname } from 'node:path'
import { digest, maxAsset, put, readSource, requireThat } from './source.mjs'

export function mapReferences(node, map) {
  if (typeof node === 'string' && node.startsWith('pkg:/')) return map(node.slice(5))
  if (Array.isArray(node)) return node.map((x) => mapReferences(x, map))
  if (node && typeof node === 'object')
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, mapReferences(v, map)]))
  return node
}

// Transport uses the hash of the stored bytes. Calibration uses the hash of
// the decoded GLB, so changing compression cannot invalidate a fit measurement.
export function publishModel({ manifest: m, files }, write, order, labels) {
  const links = new Map(),
    visiting = new Set()
  const resolve = (path) => {
    if (links.has(path)) return links.get(path)
    const record = files.get(path)
    requireThat(record && !visiting.has(path), 'Missing or recursive package link: ' + path)
    visiting.add(path)
    let bytes = record.bytes
    if (path.endsWith('.json')) {
      const content = mapReferences(JSON.parse(bytes), resolve)
      // Some captions only exist in the lazily fetched viewer or study.
      if (labels && (path === e.viewer || path === e.study)) collectLabels(content, labels)
      bytes = Buffer.from(JSON.stringify(content))
    }
    const url = write(bytes, path.endsWith('.glb') ? '.psbr' : extname(path))
    links.set(path, url)
    visiting.delete(path)
    return url
  }
  const get = (path) => mapReferences(JSON.parse(files.get(path).raw), resolve)
  const e = m.entries
  const product = get(e.catalog)
  const bundle = {
    version: m.version,
    scope: m.scope,
    adapter: m.adapter,
    source: resolve(e.sources),
    notice: resolve('licenses/NOTICE.txt'),
    credits: resolve('credits.json'),
  }
  Object.assign(product, {
    _bundle: bundle,
    cover: resolve(e.cover),
    rig: get(e.assembly),
    installOrder: order,
  })
  if (e.fit) product.fitUrl = resolve(e.fit)
  if (e.study) product.studyUrl = resolve(e.study)
  const geometryHash = digest(files.get(e.geometry).raw)
  if (m.adapter === 'recipe') {
    const geometry = get(e.geometry)
    Object.assign(product, geometry.inputs, {
      recipe: { engine: geometry.engine, stock: geometry.stock, textures: geometry.textures },
    })
    if (m.category === 'fan') {
      const casting = JSON.parse(files.get(e.geometry).raw).inputs.castingUrl?.slice(5)
      bundle.geometrySha256 = digest(
        JSON.stringify([geometryHash, casting ? digest(files.get(casting).raw) : null]),
      )
    }
  } else {
    product.modelUrl = resolve(e.geometry)
    if (['fan', 'cooler', 'psu', 'board', 'aic', 'gpu', 'support'].includes(m.category))
      bundle.geometrySha256 = geometryHash
    if (m.adapter === 'workbench') product.viewerUrl = resolve(e.viewer)
    if (m.adapter === 'assembly') product.assemblyUrl = resolve(e.viewer)
  }
  const resources = [...new Set(links.values())].sort()
  return {
    product,
    entry: {
      id: m.id,
      version: m.version,
      category: m.category,
      name: m.name,
      brand: m.brand,
      cover: product.cover,
      adapter: m.adapter,
      credits: bundle.credits,
      resources,
    },
  }
}

export function build(items, target) {
  const sizes = {}
  const write = (data, ext) => {
    requireThat(data.length > 0 && data.length <= maxAsset, 'Oversize Pages asset')
    const path = './objects/' + digest(data) + ext
    if (!sizes[path]) {
      sizes[path] = data.length
      put(join(target, path), data)
    }
    return path
  }
  const deferred = []
  const products = [],
    entries = []
  for (const item of items) {
    const labels = new Set()
    const { product, entry } = publishModel(readSource(item), write, products.length + 1, labels)
    deferred.push(labels)
    products.push(product)
    entries.push(entry)
  }
  const locales = englishText(products, deferred, write)
  const raw = Buffer.from(JSON.stringify(products))
  requireThat(raw.length <= 64 * 1024 * 1024, 'Decompressed catalog exceeds the supported reader size')
  const encoded = gzipSync(raw, { level: 9 })
  encoded[9] = 255 // RFC 1952 OS unspecified. Keep the object ID stable across build hosts.
  const details = write(encoded, '.psgz')
  const revision = parseInt(details.slice('./objects/'.length, './objects/'.length + 12), 16)
  const catalog = {
    schema: 'partscope/registry@1',
    api: 1,
    revision,
    mode: 'static',
    details,
    locales,
    entries,
    sizes,
  }
  const index = Buffer.from(JSON.stringify(catalog))
  const count = Object.keys(sizes).length + 7
  requireThat(index.length <= 4 * 1024 * 1024 && count <= 20000, 'Pages site limit exceeded')
  put(join(target, 'catalog.json'), index)
  put(
    join(target, '_headers'),
    [
      '/*',
      '  Access-Control-Allow-Origin: *',
      '  Cross-Origin-Resource-Policy: cross-origin',
      '  X-Content-Type-Options: nosniff',
      '  Referrer-Policy: no-referrer',
      "  Content-Security-Policy: default-src 'none'; img-src 'self'; style-src 'self'; script-src " +
        scriptPolicy +
        "; frame-ancestors 'none'; base-uri 'none'",
      '/objects/*',
      '  Cache-Control: public, max-age=31536000, immutable, no-transform',
      '/catalog.json',
      '  Cache-Control: public, max-age=0, must-revalidate',
      '',
    ].join('\n'),
  )
  put(
    join(target, '404.html'),
    '<!doctype html><meta charset="utf-8"><title>Missing model</title><h1>404</h1><a href="/catalog.json">PartScope catalog</a>',
  )
  directory(entries, target)
  const all = Object.values(sizes)
  console.log(
    JSON.stringify({
      models: entries.length,
      revision,
      files: count,
      index: index.length,
      details: sizes[details],
      bytes: all.reduce((a, b) => a + b, 0),
      largest: Math.max(...all),
    }),
  )
  return catalog
}
