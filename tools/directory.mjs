// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { put } from './source.mjs'

import { createHash } from 'node:crypto'
import englishNames from '../locales/en/names.json' with { type: 'json' }

const language = readFileSync(new URL('directory-language.js', import.meta.url), 'utf8').replaceAll(
  '\r\n',
  '\n',
)
export const scriptPolicy = "'sha256-" + createHash('sha256').update(language).digest('base64') + "'"
const categories = {
  board: ['Motherboards', '主板'],
  cpu: ['Processors', '处理器'],
  gpu: ['Graphics cards', '显卡'],
  ram: ['Memory', '内存'],
  ssd: ['Storage', '硬盘'],
  fan: ['Fans', '风扇'],
  psu: ['Power supplies', '电源'],
  chassis: ['Cases', '机箱'],
  cooler: ['CPU coolers', 'CPU 散热器'],
  bay: ['Drive cages', '光驱扩展'],
  support: ['GPU supports', '显卡支架'],
  aic: ['Expansion cards', '扩展卡'],
}
const repo = 'https://github.com/PartScope/PartScope-Models'
const portal = 'https://partscope.madtom.us/'
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const icon =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="#55e2d1">\n<path d="m18 1 16 8.5-6.1 3.3L18 7.5 8.2 13 2 9.6Z"/>\n<path d="m2 12.5 13 7.2v6.6l-7-3.9v7.4l-6-3.4Z"/>\n<path d="m18 10.7 7 3.8-7 3.9-7-3.9Z"/>\n<path d="M18 21.6 34 13v6.4l-10.1 5.5V32L18 35.1Z"/>\n<path d="M26.9 26.3 34 22.5v4.1l-7.1 3.8Z" fill="#31a4aa"/>\n</svg>'

export function card(entry, zh = false) {
  const { id, category, name, brand, version, cover } = entry
  const title = !zh && Object.hasOwn(englishNames, name) ? englishNames[name] : name
  const source = repo + '/tree/main/models/' + esc(category) + '/' + esc(id)
  return `<article>
<a class="view" href="${portal}?lang=${zh ? 'zh-CN' : 'en'}#${esc(id)}" title="${zh ? '打开三维模型' : 'View in 3D'}">
 <img src="${esc(cover)}" alt="" width="288" height="166" loading="lazy" decoding="async">
 <small>${esc(brand)}</small>
 <h3>${esc(title)}</h3>
</a>
<footer><a href="${source}">${zh ? '源文件' : 'Source'} <span>↗</span></a><a href="${esc(entry.credits)}">${zh ? '署名' : 'Credits'}</a><code>v${esc(version)}</code></footer>
</article>`
}

function render(entries, zh) {
  const t = (en, cn) => (zh ? cn : en)
  const groups = Object.entries(Object.groupBy(entries, (item) => item.category))
  const category = (id) => esc(categories[id]?.[Number(zh)] || id)
  const nav = groups
    .map(([id, items]) => `<a href="#${esc(id)}">${category(id)} <span>${items.length}</span></a>`)
    .join('')
  const sections = groups
    .map(
      ([id, items]) =>
        `<section id="${esc(id)}"><div class="label"><h2>${category(id)}</h2><span>${items.length}${t('', ' 款')}</span><a href="#top">${t('Back to top', '回顶部')} ↑</a></div><div class="grid">${items.map((item) => card(item, zh)).join('')}</div></section>`,
    )
    .join('\n')
  const heading = t('Hardware models', '硬件模型库')
  const locale = t('en', 'zh-CN')
  const other = t('zh-CN', 'en')
  const guide = repo + '/blob/main/CONTRIBUTING' + t('', '.zh-CN') + '.md'
  return `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${t('Explore editable 3D PC parts, mounting data, sources and licenses in the PartScope library.', '浏览可编辑的 PartScope 硬件模型、装配参数、来源与许可。')}">
<link rel="alternate" hreflang="en" href="./?lang=en"><link rel="alternate" hreflang="zh-CN" href="./zh.html?lang=zh-CN">
<title>${heading} · PartScope</title><link rel="icon" href="./mark.svg"><link rel="stylesheet" href="./directory.css">
<script>${language}</script></head>
<body id="top">
<header><div class="row"><a class="brand" href="${portal}?lang=${zh ? 'zh-CN' : 'en'}">${icon}PartScope</a>
<a class="language" href="${t('./zh.html?lang=zh-CN', './?lang=en')}" lang="${other}" hreflang="${other}">${t('简体中文', 'English')}</a>
<a class="source" href="${repo}">GitHub</a><a class="launch" href="${portal}?lang=${zh ? 'zh-CN' : 'en'}#build">${t('PC builder', '在线装机')} ↗</a></div></header>
<main>
<div class="intro"><div><h1>${heading}</h1><p>${t(groups.length + ' categories · ' + entries.length + ' models · Original work', groups.length + ' 个品类 · ' + entries.length + ' 款模型 · 原创模型')} <a href="${repo}/blob/main/NOTICE.md">CC BY-SA 4.0</a></p></div>
<div class="links"><a href="./catalog.json">${t('Catalog JSON', '目录 JSON')}</a><a href="${guide}">${t('Contribute', '贡献指南')}</a><a class="download" href="${repo}/releases">${t('Download models', '下载模型包')} ↓</a></div></div>
<nav aria-label="${t('Hardware categories', '硬件分类')}">${nav}</nav>
${sections}
<div class="bottom"><a href="${repo}/issues/new?template=request.yml">${t('Request a model', '提交模型需求')}</a><a href="${repo}/issues/new?template=model-fix.yml">${t('Report a model issue', '反馈模型问题')}</a><a href="${repo}/blob/main/NOTICE.md">${t('Licenses and credits', '许可与署名')}</a><a href="https://github.com/PartScope/PartScope">${t('App source', '程序源码')}</a></div>
</main></body></html>`
}
export function directory(entries, target) {
  put(join(target, 'directory.css'), readFileSync(new URL('directory.css', import.meta.url)))
  put(join(target, 'mark.svg'), icon)
  put(join(target, 'index.html'), render(entries, false))
  put(join(target, 'zh.html'), render(entries, true))
}
