// SPDX-License-Identifier: AGPL-3.0-only
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve, relative, sep, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, brotliDecompressSync, constants, gunzipSync } from 'node:zlib'

export const root = fileURLToPath(new URL('../', import.meta.url))
export const models = join(root, 'models')
export const categories = [
  'board',
  'cpu',
  'gpu',
  'ram',
  'ssd',
  'fan',
  'psu',
  'chassis',
  'cooler',
  'bay',
  'aic',
  'support',
]
export const mib = 1024 ** 2
export const maxAsset = 25 * mib
const maxRaw = 384 * mib
export const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
export const serialize = (data) => Buffer.from(JSON.stringify(data, null, 2) + '\n')
export function requireThat(ok, reason) {
  if (!ok) throw Error(reason)
}

export function checkPath(path) {
  requireThat(
    typeof path === 'string' &&
      path.length <= 190 &&
      path
        .split('/')
        .every(
          (s) =>
            /^[a-z0-9_-][a-z0-9_.-]{0,110}(?<!\.)$/i.test(s) &&
            !/^(?:private|con|prn|nul|aux|lpt\d|com\d|secrets)(?:\.|$)/i.test(s),
        ) &&
      /\.(?:glb(?:\.br|\.gz)?|webp|jpe?g|png|json|txt|md|ktx2|hdr|bin)$/.test(path),
    'Unsafe model path: ' + String(path).slice(0, 100),
  )
  return path
}

function walk(folder, prefix = '') {
  const data = []
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const path = prefix + entry.name
    requireThat(!entry.isSymbolicLink(), 'Links are not accepted: ' + path)
    if (entry.isDirectory()) data.push(...walk(join(folder, entry.name), path + '/'))
    else {
      requireThat(entry.isFile(), 'Regular files only: ' + path)
      data.push(checkPath(path))
    }
  }
  return data.sort()
}
function file(dir, path, max = maxAsset) {
  const target = join(dir, checkPath(path))
  const entry = lstatSync(target)
  requireThat(
    entry.isFile() && entry.size > 0 && entry.size <= max,
    path + ' exceeds file size limits or is not a regular file',
  )
  return readFileSync(target)
}

export function checkJSON(value, keys, depth = 0) {
  requireThat(depth < 90, 'Metadata is nested too deeply')
  if (typeof value === 'string') {
    if (value.startsWith('pkg:/')) requireThat(keys.has(value.slice(5)), 'Undeclared reference: ' + value)
    requireThat(
      !/^\s*(?:(?:javascript|data|blob|file|vbscript):|[A-Za-z]:[\\/]|(?:\/\/|\.?\/(?:api|models|assets|objects)\/)|https?:\/\/(?:[^/]*@|localhost\b|127\.0\.0\.1\b|0\.0\.0\.0\b|\[::1\]))/i.test(
        value,
      ) && !/[?&](?:access_token|token|X-Amz-Signature|signature|key-pair-id|vd_source)=/i.test(value),
      'Non-public link or unsafe resource',
    )
  } else if (value && typeof value === 'object') {
    for (const [key, node] of Object.entries(value)) {
      requireThat(
        !['__proto__', 'prototype', 'constructor', 'privateExtras', 'localRef'].includes(key),
        'Reserved metadata key: ' + key,
      )
      checkJSON(node, keys, depth + 1)
    }
  }
}

export function checkHeader(m) {
  requireThat(
    m.schema === 'partscope/model@1' && m.scope === 'public' && categories.includes(m.category),
    'Expected a public PartScope model',
  )
  requireThat(
    typeof m.id === 'string' &&
      /^[a-z0-9][a-z0-9_-]{0,95}$/.test(m.id) &&
      !/^(?:live|workshop|build|packages|progress|api|models|catalog|constructor|prototype|con|prn|nul|aux|lpt\d|com\d)$/i.test(
        m.id,
      ),
    'Invalid id',
  )
  requireThat(
    typeof m.version === 'string' && /^(?:0|[1-9]\d{0,6})(?:\.(?:0|[1-9]\d{0,6})){2}$/.test(m.version),
    'Expected major.minor.patch',
  )
  requireThat(
    ['glb', 'workbench', 'recipe', 'assembly'].includes(m.adapter) &&
      Number.isInteger(m.order) &&
      m.order >= 0 &&
      m.order <= 1000000,
    'Unsupported adapter or order',
  )
  for (const key of ['name', 'brand'])
    requireThat(
      typeof m[key] === 'string' && m[key].trim() && m[key].length <= 190,
      'Missing or invalid ' + key,
    )
  for (const r of ['assembly', 'catalog', 'sources', 'cover', 'geometry']) checkPath(m.entries[r])
  for (const [k, p] of Object.entries(m.entries)) {
    requireThat(
      ['catalog', 'cover', 'sources', 'assembly', 'geometry', 'fit', 'viewer', 'study'].includes(k),
      'Unknown entry ' + k,
    )
    checkPath(p)
  }
  if (['assembly', 'workbench'].includes(m.adapter)) checkPath(m.entries.viewer)
  requireThat(
    m.entries.geometry.endsWith(m.adapter === 'recipe' ? '.json' : '.glb') &&
      (!m.entries.fit || m.entries.fit.endsWith('.glb')),
    'Geometry does not match adapter',
  )
}
function validate(doc, files) {
  const e = doc.entries
  const get = (name) => JSON.parse(files.get(name).raw)
  const keys = new Set(files.keys())
  for (const path of Object.values(e)) requireThat(keys.has(path), 'Missing declared file ' + path)
  for (const [name, record] of files) if (name.endsWith('.json')) checkJSON(JSON.parse(record.raw), keys)
  requireThat(keys.has('credits.json'), 'Missing credits.json. Use npm run import for a new contribution.')
  const credits = get('credits.json')
  requireThat(
    credits.license === 'CC-BY-SA-4.0' &&
      credits.authors?.length &&
      credits.authors.every((a) => typeof a === 'string' && a.trim()) &&
      /^https:\/\//.test(credits.source) &&
      Array.isArray(credits.changes) &&
      credits.changes.some((line) => typeof line === 'string' && line.trim()) &&
      Array.isArray(credits.thirdParty) &&
      keys.has('licenses/NOTICE.txt') &&
      keys.has('licenses/CC-BY-SA-4.0.txt'),
    'Include attribution, notices, changes, license and provenance',
  )
  const card = get(e.catalog)
  requireThat(
    card.id === doc.id &&
      card.type === categories.indexOf(doc.category) &&
      card.brand === doc.brand &&
      card.name === doc.name &&
      !card.draft &&
      !card.checking &&
      !card.trial &&
      card.parts?.length &&
      card.tags?.length &&
      card.specs?.length,
    'Metadata mismatch or incomplete product',
  )
  const links = get(e.sources).links
  requireThat(
    Array.isArray(links) &&
      links.length > 0 &&
      links.every((v) => /^https?:\/\//.test(Array.isArray(v) ? v[1] : v?.url || v)),
    'Provide public reference links',
  )
  const assembly = get(e.assembly)
  requireThat(assembly && typeof assembly === 'object' && !Array.isArray(assembly), 'Invalid assembly')
  if (doc.adapter === 'recipe') {
    const data = get(e.geometry)
    requireThat(
      data.engine === 'partscope/recipe@1' &&
        data.id === doc.id &&
        data.category === doc.category &&
        ['cpu', 'gpu', 'fan'].includes(doc.category),
      'Invalid recipe',
    )
    const inputs = {
      cpu: [],
      gpu: ['kind', 'size', 'rotorViews', 'inkBook'],
      fan: ['kind', 'size', 'fan', 'rotorViews', 'castingUrl'],
    }[doc.category]
    requireThat(
      Object.keys(data.inputs).every((k) => inputs.includes(k)),
      'Unknown recipe input',
    )
    for (const group of [data.stock, data.textures])
      for (const ref of Object.values(group))
        requireThat(ref.startsWith('pkg:/'), 'External recipe files are not allowed')
  }
  if (doc.adapter === 'workbench') {
    const view = get(e.viewer)
    requireThat(
      view.data?.components?.length && (view.scene || view.profile)?.parts?.length === card.parts.length,
      'Viewer data and parts disagree',
    )
  }
  if (doc.adapter === 'assembly') {
    const detail = get(e.viewer)
    requireThat(
      detail.id === doc.id && detail.ready && card.assembly && detail.receipt?.asset === card.assembly.hash,
      'Assembly receipt mismatch',
    )
  }
  if (doc.adapter === 'glb')
    requireThat(
      card.data?.components?.length && (card.profile || card.scene),
      'Provide a board display profile or use the workbench adapter',
    )
}

function checkGLB(b) {
  requireThat(
    b.length >= 28 &&
      b.toString('ascii', 0, 4) === 'glTF' &&
      b.readUInt32LE(4) === 2 &&
      b.readUInt32LE(8) === b.length &&
      b.toString('ascii', 16, 20) === 'JSON',
    'Invalid GLB 2.0 header',
  )
  const jsonSize = b.readUInt32LE(12),
    end = jsonSize + 20
  requireThat(
    end + 8 <= b.length &&
      end + 8 + b.readUInt32LE(end) === b.length &&
      b.toString('ascii', end + 4, end + 8) === 'BIN\0',
    'Invalid GLB binary chunk',
  )
  const g = JSON.parse(b.toString('utf8', 20, end))
  requireThat(
    g.buffers?.length === 1 &&
      !g.buffers[0].uri &&
      !g.images?.some((i) => i.uri || !Number.isInteger(i.bufferView)) &&
      !g.textures?.some((t) => t.source !== undefined && !g.images?.[t.source]),
    'Embed all GLB images and buffers in the file',
  )
  requireThat(
    g.meshes?.length &&
      g.nodes?.length &&
      g.buffers[0].byteLength <= b.length - end - 8 &&
      g.bufferViews?.every(
        (view) =>
          view.buffer === 0 &&
          (view.byteOffset ?? 0) >= 0 &&
          view.byteLength > 0 &&
          (view.byteOffset ?? 0) + view.byteLength <= g.buffers[0].byteLength,
      ),
    'Invalid buffer range or empty mesh',
  )
  requireThat(
    !/(?:[A-Z]:\\\\(?:Users|Projects|Temp)\\|file:\/\/\/|https?:\/\/(?:localhost|127\.0\.0\.1))/i.test(
      b.toString('utf8', 20, end),
    ),
    'Workstation path in GLB',
  )
}

export function discover() {
  const entries = []
  const ids = new Set()
  for (const category of readdirSync(models, { withFileTypes: true })) {
    requireThat(
      category.isDirectory() && categories.includes(category.name),
      'Unexpected category: ' + category.name,
    )
    const dir = join(models, category.name)
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      requireThat(
        entry.isDirectory() && !ids.has(entry.name),
        'Duplicate id or unexpected model folder: ' + entry.name,
      )
      const folder = join(dir, entry.name)
      const doc = JSON.parse(file(folder, 'model.json', mib))
      checkHeader(doc)
      requireThat(
        doc.id === entry.name && category.name === doc.category,
        'Folder and model id/category differ',
      )
      ids.add(doc.id)
      entries.push({ doc, folder })
    }
  }
  requireThat(entries.length > 0, 'No models checked out')
  return entries.sort(
    (a, b) =>
      categories.indexOf(a.doc.category) - categories.indexOf(b.doc.category) ||
      a.doc.order - b.doc.order ||
      (a.doc.id < b.doc.id ? -1 : 1),
  )
}

export function readSource({ doc, folder }) {
  checkHeader(doc)
  const { sha256, ...header } = doc
  requireThat(
    Object.keys(header).every((k) =>
      [
        'schema',
        'scope',
        'category',
        'id',
        'version',
        'adapter',
        'brand',
        'name',
        'order',
        'entries',
      ].includes(k),
    ),
    'Unexpected model field',
  )
  const paths = walk(folder).filter((p) => p !== 'model.json')
  requireThat(
    paths.length <= 3000 && paths.length === Object.keys(sha256).length,
    'Undeclared file or incomplete checkout',
  )
  const files = new Map()
  let size = 0
  for (const stored of paths) {
    const bytes = file(folder, stored)
    requireThat(sha256[stored] === digest(bytes), 'SHA-256 mismatch: ' + stored)
    const compressed = stored.endsWith('.glb.br')
    requireThat(!stored.endsWith('.glb') && !stored.endsWith('.gz'), 'Store GLBs using npm run pack')
    const path = compressed ? stored.slice(0, -3) : stored
    const raw = compressed ? brotliDecompressSync(bytes, { maxOutputLength: maxRaw }) : bytes
    if (compressed) checkGLB(raw)
    size += raw.length
    requireThat(size <= 768 * mib, 'Maximum expanded model size exceeded')
    files.set(path, { bytes, raw })
  }
  validate(doc, files)
  const manifest = { ...header, files: [...files].map(([path, f]) => ({ path, bytes: f.raw.length })) }
  return { manifest, files, size }
}

export function put(path, bytes) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, bytes)
}
export function unpack(item, target) {
  const source = readSource(item)
  const { manifest, files } = source
  requireThat(!existsSync(target), 'Output already exists: ' + target)
  for (const [file, record] of files) put(join(target, file), record.raw)
  put(join(target, 'manifest.json'), serialize(manifest))
  return source
}

export function pack(from, to = models) {
  const folder = resolve(from)
  requireThat(!lstatSync(folder).isSymbolicLink(), 'Link not allowed')
  const { files: declared, ...doc } = JSON.parse(file(folder, 'manifest.json', mib))
  requireThat(!Object.hasOwn(doc, 'sha256'), 'Use the unpacked manifest.json')
  if (doc.entries?.fit?.endsWith('.glb.gz')) doc.entries.fit = doc.entries.fit.slice(0, -3)
  checkHeader(doc)
  const names = walk(folder).filter((p) => p !== 'manifest.json')
  requireThat(
    names.length <= 3000 &&
      Array.isArray(declared) &&
      declared.length === names.length &&
      new Set(declared.map((d) => d.path)).size === declared.length &&
      declared.every((d) => names.includes(d.path)),
    'Update the manifest file list before packing',
  )
  const out = join(to, doc.category, doc.id)
  requireThat(
    !existsSync(out),
    'Refusing to replace an existing model. Pack to a new directory and review the diff.',
  )
  const rel = relative(folder, out)
  requireThat(isAbsolute(rel) || rel.startsWith('..' + sep), 'Output must not be inside the input folder')
  const content = new Map()
  const sha256 = {}
  let total = 0
  for (const name of names) {
    let raw = file(folder, name, maxRaw)
    const path = name.replace(/\.glb\.gz$/, '.glb')
    if (path !== name) raw = gunzipSync(raw, { maxOutputLength: maxRaw })
    else if (/\.(json|md|txt)$/.test(path)) raw = Buffer.from(raw.toString('utf8').replaceAll('\r\n', '\n'))
    const isGLB = path.endsWith('.glb')
    requireThat(!content.has(path) && !path.endsWith('.br'), 'Duplicate or already compressed input')
    if (isGLB) checkGLB(raw)
    total += raw.length
    requireThat(total <= 768 * mib, 'Expanded package too large')
    const stored = isGLB ? path + '.br' : path
    const bytes = isGLB
      ? brotliCompressSync(raw, {
          params: { [constants.BROTLI_PARAM_QUALITY]: 5, [constants.BROTLI_PARAM_LGWIN]: 23 },
        })
      : raw
    requireThat(bytes.length <= maxAsset, 'Asset exceeds 25 MiB. Simplify or separate the model.')
    sha256[stored] = digest(bytes)
    content.set(path, { raw, bytes, stored })
  }
  validate(doc, content)
  for (const item of content.values()) put(join(out, item.stored), item.bytes)
  put(join(out, 'model.json'), serialize({ ...doc, sha256 }))
  return out
}
