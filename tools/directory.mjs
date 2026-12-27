// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { put } from './source.mjs'

const names = {
  board: '主板',
  cpu: '处理器',
  gpu: '显卡',
  ram: '内存',
  ssd: '硬盘',
  fan: '风扇',
  psu: '电源',
  chassis: '机箱',
  cooler: 'CPU 散热器',
  bay: '光驱扩展',
  aic: '扩展卡',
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
export function card(entry) {
  const { id, category, name, brand, version, cover } = entry
  const source = repo + '/tree/main/models/' + esc(category) + '/' + esc(id)
  return `<article>
<a class="view" href="${portal}#${esc(id)}" title="打开三维模型">
 <img src="${esc(cover)}" alt="" width="288" height="166" loading="lazy" decoding="async">
 <small>${esc(brand)}</small>
 <h3>${esc(name)}</h3>
</a>
<footer><a href="${source}">源文件 <span>↗</span></a><a href="${esc(entry.credits)}">署名</a><code>v${esc(version)}</code></footer>
</article>`
}
export function directory(entries, target) {
  const groups = Object.entries(Object.groupBy(entries, (item) => item.category))
  const nav = groups
    .map(([id, items]) => `<a href="#${id}">${names[id]} <span>${items.length}</span></a>`)
    .join('')
  const sections = groups
    .map(
      ([id, items]) =>
        `<section id="${id}"><div class="label"><h2>${names[id]}</h2><span>${items.length} 款</span><a href="#top">回顶部 ↑</a></div><div class="grid">${items.map(card).join('')}</div></section>`,
    )
    .join('\n')
  put(join(target, 'directory.css'), readFileSync(new URL('directory.css', import.meta.url)))
  put(
    join(target, 'index.html'),
    `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="浏览可编辑的 PartScope 硬件模型、装配参数、来源与许可。">
<title>硬件模型库 · PartScope</title><link rel="stylesheet" href="./directory.css"></head>
<body id="top">
<header><div class="row"><a class="brand" href="${portal}">${icon}PartScope</a>
<a class="source" href="${repo}">GitHub</a><a class="launch" href="${portal}#build">在线装机 ↗</a></div></header>
<main>
<div class="intro"><div><h1>硬件模型库</h1><p>${groups.length} 个品类 · ${entries.length} 款模型 · 原创模型 <a href="${repo}/blob/main/NOTICE.md">CC BY-SA 4.0</a></p></div>
<div class="links"><a href="./catalog.json">目录 JSON</a><a href="${repo}/blob/main/CONTRIBUTING.md">贡献指南</a><a class="download" href="${repo}/releases">下载模型包 ↓</a></div></div>
<nav aria-label="硬件分类">${nav}</nav>
${sections}
<div class="bottom"><a href="${repo}/issues/new?template=request.yml">提交模型需求</a><a href="${repo}/issues/new?template=model-fix.yml">反馈模型问题</a><a href="${repo}/blob/main/NOTICE.md">许可与署名</a><a href="https://github.com/PartScope/PartScope">程序源码</a></div>
</main></body></html>`,
  )
}
