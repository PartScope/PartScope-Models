<a href="https://partscope.madtom.us/?lang=zh-CN#nh-c14s">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/media/cover-mobile.zh-CN.jpg">
    <img src="docs/media/cover.zh-CN.jpg" width="100%" alt="PartScope 硬件模型库 · 打开猫头鹰 NH-C14S，查看鳍片、热管、风扇和扣具的分层结构">
  </picture>
</a>

<p align="center">
  <a href="https://partscope-models.madtom.us/zh.html?lang=zh-CN"><strong>浏览模型</strong></a>  ·  <a href="https://github.com/PartScope/PartScope-Models/releases/latest">下载模型包</a>  ·  <a href="https://partscope.madtom.us/?lang=zh-CN#build">装机台</a>  ·  <a href="CONTRIBUTING.zh-CN.md">参与建模</a>  ·  <a href="README.md">English</a>
</p>

**PartScope 模型库**保存了[三维硬件图鉴和装机台](https://partscope.madtom.us/?lang=zh-CN)用到的公开模型。打开一个[型号目录](models/cooler/nh-c14s/)，可以一起查看几何、安装基准、尺寸依据和署名。

## 散热器高 115 mm，机箱限高也是 115 mm

[打开 NH-C14S](https://partscope.madtom.us/?lang=zh-CN#nh-c14s)，切到**爆炸视图**，看看风扇怎么扣在鳍片下方。风扇下挂时，散热器高 **115 mm**（[`info.size`](models/cooler/nh-c14s/assembly.json)）。FormD T1 Reference 的风冷限高恰好也是 **115 mm**（[`info.maxAir`](models/chassis/formd-t1-reference/assembly.json)）。

<a href="https://partscope.madtom.us/?lang=zh-CN#build/demo/nh-c14s">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/media/detail-mobile.zh-CN.jpg">
    <img src="docs/media/detail.zh-CN.jpg" width="100%" alt="风扇下挂的 NH-C14S 高 115 mm，FormD T1 Reference 的风冷限高也为 115 mm。">
  </picture>
</a>

[打开这台 T1](https://partscope.madtom.us/?lang=zh-CN#build/demo/nh-c14s)，点击**查看交线**。高度方向的余量为零，模型还标出了后框和交流电源入口与散热器相交的位置。切换交流入口的安装方向，看看哪一处交线跟着移动。实装前请对照[散热器资料](models/cooler/nh-c14s/sources.json)和[机箱资料](models/chassis/formd-t1-reference/sources.json)复核具体版本。

## 一个光驱位能装几块 E1.S？

打开 [ICY DOCK MB218E5P-B](https://partscope.madtom.us/?lang=zh-CN#icydock-mb218e5p-b) 的**装盘视图**。选中一个托盘，装入 [Solidigm D7-PS1010](models/ssd/solidigm-d7-ps1010-e1s/)，再点**填满空位**。八个托盘装满后，仍可逐个更换。图鉴会单独记住托盘配置，装机清单保持原样。

<a href="https://partscope.madtom.us/?lang=zh-CN#icydock-mb218e5p-b">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/media/drives-mobile.zh-CN.jpg">
    <img src="docs/media/drives.zh-CN.jpg" width="100%" alt="ICY DOCK MB218E5P-B 的八个托盘都已装入 Solidigm D7-PS1010 E1.S，旁边是托盘试装面板。">
  </picture>
</a>

[硬盘笼模型](models/bay/icydock-mb218e5p-b/)可以展示盘厚和托盘位置。主机能否同时带动八块盘，还要核对背板、通道、线缆和供电。

## 取用一个型号

- **在线查看**　[图鉴](https://partscope.madtom.us/?lang=zh-CN)读取 [catalog.json](https://partscope-models.madtom.us/catalog.json)，按需加载几何。英文说明单独加载，暂无译文时显示原文。
- **本机安装**　在[发布页](https://github.com/PartScope/PartScope-Models/releases/latest)下载单个 `.psmodel`，对照 `SHA256SUMS` 校验。启动[本机应用](https://github.com/PartScope/PartScope/blob/main/docs/install-models.zh-CN.md)后，在[模型包管理](http://127.0.0.1:5230/#packages)中导入。
- **获取仓库当前版本**　发布包的版本可能与主分支不同。下面的命令只检出工具、测试和一款散热器，使用 Git、[指定版本的 Node.js](.node-version) 和 npm 11 即可。

```sh
git clone --filter=blob:none --sparse https://github.com/PartScope/PartScope-Models.git
cd PartScope-Models
git sparse-checkout set tools tests models/cooler/nh-c14s
npm ci
npm run unpack -- nh-c14s
```

在 `edits/nh-c14s/` 查看解压后的 GLB 与元数据。若只需把检出的源模型打包，执行 `npm run bundle -- nh-c14s`，模型包和摘要会写入 `packages/`。要打包自己的改动，请按[编辑指南](CONTRIBUTING.zh-CN.md#修改现有型号)操作。

<details>
<summary>文件结构和发布包复现</summary>

源文件按 `models/<品类>/<型号>/` 存放。GLB 采用 Brotli 无损压缩，部分处理器、显卡和风扇由参数生成。私人建模工单、参考照片全集与原始制作场景不在公开仓库内。

检出目标发布标签，使用该标签指定的 Node.js，执行 `npm ci` 和 `npm run bundle -- nh-c14s`。将生成的包与该版 `SHA256SUMS` 比对。在线几何文件各有独立摘要。复现 `v1.0.0` 时，需使用 UTC 以匹配当时的 ZIP 时间戳。当前工具已统一时间戳。

</details>

## 修正一个模型

[![持续集成](https://github.com/PartScope/PartScope-Models/actions/workflows/ci.yml/badge.svg?event=pull_request)](https://github.com/PartScope/PartScope-Models/actions/workflows/ci.yml) · [贡献指南](CONTRIBUTING.zh-CN.md) · [建模技能](.agents/skills/partscope-modeling/SKILL.md) · [反馈问题](https://github.com/PartScope/PartScope-Models/issues/new?template=model-fix.yml) · [申请单件或整机](https://github.com/PartScope/PartScope-Models/issues/new?template=request.yml)

1. 写明型号和修订版，附手册页码、照片或视频时间点。区分实测和推断。
2. 分别检查单件与整机，在 PR 中记录配置、结果和待核实项。只修改英文说明时，编辑 [locales/en](locales/en/)，保留模型版本。
3. 全库检查需要完整检出。使用过稀疏检出时先运行 `git sparse-checkout disable`。然后执行 `npm run list`、`npm run verify` 和 `npm run build:cloud`，生成的公开目录位于 `dist/`。[跨仓库检查](CONTRIBUTING.zh-CN.md#提交前)还需要单独检出[程序仓库](https://github.com/PartScope/PartScope)。

原创模型与本页渲染图采用 [CC BY-SA 4.0](LICENSE)，构建工具采用 [AGPL-3.0-only](LICENSE-CODE)。再发布时请保留作者、来源和许可链接，注明改动并以相同许可分享改作。第三方条款见各型号的 `credits.json`、`licenses/` 和[授权声明](NOTICE.md)。
