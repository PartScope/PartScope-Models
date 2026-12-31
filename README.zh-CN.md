<a href="https://partscope-models.madtom.us/?lang=zh-CN"><img src="docs/media/cover.jpg" width="100%" alt="PartScope 模型库 · 铝色和金色风扇"></a>

<p align="center">
  <a href="https://partscope-models.madtom.us/?lang=zh-CN"><strong>浏览模型</strong></a>　·　<a href="https://github.com/PartScope/PartScope-Models/releases/latest">下载模型包</a>　·　<a href="CONTRIBUTING.zh-CN.md">参与建模</a>　·　<a href="https://partscope.madtom.us/?lang=zh-CN#build">装机台</a>　·　<a href="README.md">English</a>
</p>

# PartScope 模型库

这里保存 [PartScope](https://github.com/PartScope/PartScope) 的公开硬件模型。每款模型都把几何与该版本已有的尺寸、安装信息、资料来源和署名放在一起。

[![持续集成](https://github.com/PartScope/PartScope-Models/actions/workflows/ci.yml/badge.svg?event=pull_request)](https://github.com/PartScope/PartScope-Models/actions/workflows/ci.yml)　[按品类浏览](https://partscope-models.madtom.us/?lang=zh-CN)　·　[提交单件或整机需求](https://github.com/PartScope/PartScope-Models/issues/new?template=request.yml)　·　[反馈模型问题](https://github.com/PartScope/PartScope-Models/issues/new?template=model-fix.yml)

## 拆开看一件硬件

打开[猫头鹰 NH-C14S](https://partscope.madtom.us/?lang=zh-CN#nh-c14s)，选择**爆炸视图**。沿着六根热管从底座看到鳍片，单独查看风扇和扣具。再把它[装进 ITX 主机](https://partscope.madtom.us/?lang=zh-CN#build/demo/nh-c14s)，旋转散热器，比较内存上方的空间。

[![NH-C14S 爆炸视图，展示鳍片、热管、风扇、扣具和安装件](docs/media/detail.zh-CN.jpg)](https://partscope.madtom.us/?lang=zh-CN#nh-c14s)

## 在图鉴里填满硬盘笼

打开 [ICY DOCK MB218E5P-B](https://partscope.madtom.us/?lang=zh-CN#icydock-mb218e5p-b)，选中一个托盘，装入一块 D7-PS1010，再点**填满空位**看八块 E1.S 一起装入的效果。图鉴会单独保存托盘选择，装机清单保持原样。主机通道、线缆和供电需要结合实物另行核对。

[![ICY DOCK 硬盘笼装入八块 Solidigm E1.S，右侧可逐个选择托盘](docs/media/drives.zh-CN.jpg)](https://partscope.madtom.us/?lang=zh-CN#icydock-mb218e5p-b)

## 只取需要的型号

| 目标 | 方法 |
| --- | --- |
| 在线查看 | [图鉴](https://partscope.madtom.us/?lang=zh-CN)读取 [catalog.json](https://partscope-models.madtom.us/catalog.json)，按需获取模型。英文说明单独加载，缺少译文时显示原文。 |
| 导入本机 | 在[发布页](https://github.com/PartScope/PartScope-Models/releases/latest)下载单个 `.psmodel`，对照 `SHA256SUMS` 校验文件，启动[本机应用](https://github.com/PartScope/PartScope/blob/main/docs/install-models.md)，进入[模型包管理](http://127.0.0.1:5230/#packages)导入。 |
| 编辑模型 | 安装 Git、[项目指定的 Node.js](.node-version) 和 npm 11。用稀疏检出只取工具和一个型号，无需 Git LFS。 |

```sh
git clone --filter=blob:none --sparse https://github.com/PartScope/PartScope-Models.git
cd PartScope-Models
git sparse-checkout set tools tests models/cooler/nh-c14s
npm ci
npm run unpack -- nh-c14s
```

在 `edits/nh-c14s/` 下查看解压后的 GLB 和元数据。源文件位于 `models/<品类>/<型号>/`，GLB 使用 Brotli 无损压缩。部分处理器、显卡和风扇由声明式参数生成。仓库不含私人工单、参考图全集或逐件的原始建模工程。

## 提交一次修正

1. 确认具体型号和修订版，附手册页码、照片或装机视频时间点，标明哪些尺寸仍属推断。
2. 按[贡献指南](CONTRIBUTING.zh-CN.md)和[建模技能](.agents/skills/partscope-modeling/SKILL.md)编辑。若仅修正英文说明，可直接改 [locales/en](locales/en/) 的对应条目，保留模型版本。
3. 分别查看单件和装机效果，在 Pull Request 里附上验证配置、结果与尚未确认的细节。

全库检查需要完整检出。如果先前用了稀疏检出，请先运行 `git sparse-checkout disable`。再执行 `npm run list`、`npm run verify` 和 `npm run build:cloud`。生成的公开目录位于 `dist/`。[跨仓库验收](CONTRIBUTING.zh-CN.md)还需要单独检出程序仓库。

<details>
<summary>复现已发布的模型包</summary>

检出发布标签，使用项目指定的 Node.js 版本，执行 `npm ci` 和 `npm run bundle -- nh-c14s`。将 `packages/` 中该型号的 `.psmodel` 与发布页的 `SHA256SUMS` 比对。在线几何对象各有独立摘要。复现 `v1.0.0` 时，旧工具按本地时区写入 ZIP 时间，需使用 UTC。现有工具已固定跨时区的 ZIP 时间。

</details>

## 署名与许可

原创模型采用 [CC BY-SA 4.0](LICENSE)，构建工具采用 [AGPL-3.0-only](LICENSE-CODE)。请保留作者、来源和许可链接，说明改动。各型号的 `credits.json`、`licenses/` 及 [NOTICE.md](NOTICE.md) 记录第三方许可与例外。
