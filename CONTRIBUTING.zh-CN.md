# 提交模型

[English](CONTRIBUTING.md) · **简体中文**

[English](CONTRIBUTING.md) · **简体中文**

先确认完整型号、修订与证据范围。给已有模型报错可直接创建 [Issue](https://github.com/PartScope/PartScope-Models/issues/new/choose)。如要提交文件，请 Fork、从 `main` 新建分支，并将程序和模型两个仓库放在同级目录。分别运行 `npm ci`。若目录名不同，设置环境变量 `PARTSCOPE_APP` 指向程序根目录。

## 修改现有型号

```sh
npm run unpack -- nh-c14s
```

1. 在 `edits/nh-c14s/` 修改解压的 GLB、元数据或配方。模型使用 glTF 坐标，装配参数单位为毫米。更新 `sources.json` 及推断边界，检查图鉴与装机台使用同一坐标系。
2. 在 `manifest.json` 提升三段式版本号。增减文件时同步清单 `files` 中的路径。不要手改压缩文件摘要。保留原作者、版本、许可及第三方说明，在 `credits.json` 和 `licenses/NOTICE.txt` 中补充署名与改动。
3. 执行下列命令。默认结果在 `edits/prepared/cooler/nh-c14s/`，已有目录会被拒绝覆盖。可指定另一个空输出根目录。核对清单后，将准备好的**单个型号目录**与 `models/cooler/nh-c14s/` 对齐，检查差异和应移除的旧文件。
4. 若几何或版本变动影响别的部件，重新试装和测量后再同步关联记录。不得把旧版接触报告批量改为新版本号。

```sh
npm run pack -- edits/nh-c14s
npm run verify
npm run bundle -- nh-c14s
```

## 新建型号

按[建模指南](https://github.com/PartScope/PartScope/blob/main/docs/partscope-modeling/SKILL.md)和[程序包格式](https://github.com/PartScope/PartScope/blob/main/docs/model-packages.md)制作一个公开包。在程序仓库执行 `npm run model -- check <解包目录>`。若只有 `.psmodel`，先用 `npm run model -- unpack <文件> --out <新目录>` 解开。

确认有权按 CC BY-SA 4.0 分享原创内容后，在模型仓库运行以下命令，将参数换成自己的公开署名与改动说明。每项第三方内容用 `--credit` 增加来源、许可和修改说明，并附上必要的许可文件。

```sh
npm run import -- ../my-model --author "Public name" --changes "Initial model and measured fit" --license CC-BY-SA-4.0
```

工具只读输入，复核公开范围，并把普通 GLB 的默认分件与镜头信息写入副本。检查 `edits/prepared/<category>/<id>/` 的素材、许可、来源链接和工位路径，再将这一个目录加入 `models/`。若已有原作者，请保留完整署名与原作链接。工具不能替代授权审查。

## 订正英文标签

在 [locales/en](locales/en/) 中找到原文所属文件，保留中文键，修改英文值。型号、数字、单位和推断范围要与原文一致。目录名称使用 `names.json`。每个原文只留一处。构建只打包本次公开模型实际使用的译文，英文界面按需加载，缺失时保留原文。仅修改译文不需要提升几何版本。

## 提交前

```sh
npm run verify
npm run test:contract
npm run build:cloud
npm run bundle
npm run test:installed
```

- 全量测试需完整检出模型，并安装相邻程序仓库的依赖。`test:contract` 先用样件验证导入、署名和私有文件排除，再逐件比对本机读入与在线目录。`test:installed` 将 `packages/` 中整批包安装到新临时库，再运行装机测试。测试时 `packages/` 应仅包含当前版本。
- CI 还会在临时程序副本中用 Chrome 访问本次构建的目录，检查单件按需加载与断网刷新。本机复测请将 `PARTSCOPE_APP` 指向已安装依赖的临时程序副本，完成模型站构建后运行 `node tests/reader.mjs`。这会重建该副本的 `apps/web/dist-public/`，其中的临时地址只供测试。可设 `PS_CHROME=msedge`，用 `PS_ALL=1` 做整库离线回归。
- 每个存储文件最多 25 MiB，每个未压缩文件最多 384 MiB，单件展开总量最多 768 MiB。保留轻量装机几何的安装面、通孔、包络和可动件。
- 使用厂商手册和同版拆装作为依据，记录页码或视频时间点。附自制渲染截图、实际验证步骤和无法核实的范围。不得上传无权分发的照片、商标素材、厂商 CAD、可执行程序、客户工程和私有记录。
- 提交相关型号目录。工具改动请单独说明。不要提交 `edits/`、`dist/`、`packages/`。创建 PR，检查 CI 和维护者意见，合并后主分支更新公开目录。发版标签另行生成独立下载包。
