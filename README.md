# PartScope Models

[![CI](https://github.com/PartScope/PartScope-Models/actions/workflows/ci.yml/badge.svg)](https://github.com/PartScope/PartScope-Models/actions/workflows/ci.yml) · [在线硬件图鉴](https://partscope-app.pages.dev/) · [模型目录](https://partscope-models.pages.dev/) · [下载独立模型包](https://github.com/PartScope/PartScope-Models/releases) · [程序源码](https://github.com/PartScope/PartScope)

这里保存 PartScope 的公开模型、装配参数、来源、署名及构建工具。可直接在线查看 [G360](https://partscope-app.pages.dev/#g360-atmos-ii-pro-gold)、[NH-C14S](https://partscope-app.pages.dev/#nh-c14s) 和 [EVOLV X2 MATRIX](https://partscope-app.pages.dev/#phanteks-evolv-x2-matrix)，或进入[装机台](https://partscope-app.pages.dev/#build)。

## 如何使用

| 目标 | 入口 |
| --- | --- |
| 在线看模型 | 程序从 [catalog.json](https://partscope-models.pages.dev/catalog.json) 读取目录，用到时下载对应几何。浏览过的模型可离线复用 |
| 在本机导入 | 从 [Releases](https://github.com/PartScope/PartScope-Models/releases) 下载任意 `.psmodel`，核对 `SHA256SUMS` 后拖入本机程序的「模型包」 |
| 提需求 | [做单件或整机](https://github.com/PartScope/PartScope-Models/issues/new?template=request.yml) · [带模型合作投稿](https://github.com/PartScope/PartScope-Models/issues/new?template=video.yml) |
| 纠错和共建 | [报告差异](https://github.com/PartScope/PartScope-Models/issues/new?template=model-fix.yml) · [贡献指南](CONTRIBUTING.md) · [建模技能](.agents/skills/partscope-modeling/SKILL.md) |

## 编辑单件

安装 `.node-version` 中的 Node 和 npm 11。模型源文件位于 `models/<品类>/<型号>/`。GLB 用 Brotli 无损压缩，解包后可在 Blender 等工具编辑。部分 CPU、显卡和风扇由声明式参数生成。模型包不含私有工单、参考图全集或逐件的原始建模工程。

```sh
npm ci
npm run list
npm run unpack -- nh-c14s
npm run bundle -- nh-c14s
```

只需要一件时可用 Git 的部分克隆与稀疏检出。以下命令同时取回工具和一个型号。全库验证与上线构建需要完整检出。

```sh
git clone --filter=blob:none --sparse https://github.com/PartScope/PartScope-Models.git
cd PartScope-Models
git sparse-checkout set tools tests models/cooler/nh-c14s
npm ci
npm run unpack -- nh-c14s
```

## 本机复现下载包

要与某次发布逐字节比对，使用同名标签的模型数据、仓库固定的 Node 版本和 `npm ci`。比较 `packages/` 中单件的 SHA-256 与该版发布页的 `SHA256SUMS`，不要用网页上的压缩几何摘要替代整包摘要。旧版 `v1.0.0` 标签中的工具按本地时区写入 ZIP 时间。使用旧工具复现该版时请在 UTC 时区打包，当前工具已经固定了跨时区的 ZIP 时间。

## 构建与许可

运行 `npm run verify` 复核清单与资源，`npm run build:cloud` 将匿名可读的静态目录写入 `dist/`。跨仓库验收见[贡献指南](CONTRIBUTING.md)。本仓库使用普通 Git 存储，不需要 Git LFS。

原创模型采用 [CC BY-SA 4.0](LICENSE)，工具采用 [AGPL-3.0-only](LICENSE-CODE)。每件模型的 `credits.json`、`licenses/` 与 [NOTICE.md](NOTICE.md) 记录署名、修改和例外。品牌和第三方资料的权利归原权利人。
