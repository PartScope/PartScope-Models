// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { requireThat } from './source.mjs'

const folder = new URL('../locales/en/', import.meta.url)
const han = /[\u3400-\u9fff]/

// Keep the original labels, evidence and geometry in the existing catalog.
// The optional file contains literal display strings for this build only.
export function englishText(products, write) {
  const available = new Set()
  const visit = (value) => {
    if (typeof value === 'string') {
      if (han.test(value)) available.add(value)
    } else if (value && typeof value === 'object') {
      for (const field of Object.values(value)) visit(field)
    }
  }
  visit(products)
  const entries = new Map()
  for (const name of readdirSync(folder).filter((x) => x.endsWith('.json')).sort()) {
    const doc = JSON.parse(readFileSync(new URL(name, folder), 'utf8'))
    for (const [source, label] of Object.entries(doc)) {
      requireThat(
        han.test(source) && source.length <= 4096 &&
        typeof label === 'string' && label.trim() && label.length <= 4096 &&
        !/[\u202a-\u202e\u2066-\u2069]/.test(label),
        'Invalid localized text in ' + name + ' for ' + source.slice(0, 60)
      )
      if (!available.has(source)) continue
      requireThat(!entries.has(source), 'Repeated translation in ' + name + ' for ' + source.slice(0, 60))
      entries.set(source, label)
    }
  }
  if (!entries.size) return {}
  const sorted = [...entries].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
  const raw = Buffer.from(JSON.stringify(sorted))
  requireThat(entries.size <= 50000 && raw.length <= 16 * 1024 * 1024, 'Split this translation catalog')
  const encoded = gzipSync(raw, { level: 9 })
  encoded[9] = 255
  requireThat(encoded.length <= 5 * 1024 * 1024, 'Compressed translation catalog is too large')
  return { en: write(encoded, '.psgz') }
}
