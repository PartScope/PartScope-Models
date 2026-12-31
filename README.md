<a href="https://partscope-models.madtom.us/?lang=en"><img src="docs/media/cover.jpg" width="100%" alt="PartScope Models · Aluminum and gold fans"></a>

<p align="center">
  <a href="https://partscope-models.madtom.us/?lang=en"><strong>Explore models</strong></a>　·　<a href="https://github.com/PartScope/PartScope-Models/releases/latest">Get packages</a>　·　<a href="CONTRIBUTING.md">Contribute</a>　·　<a href="https://partscope.madtom.us/?lang=en#build">PC builder</a>　·　<a href="README.zh-CN.md">简体中文</a>
</p>

# PartScope Models

An open library of PC components for [PartScope](https://github.com/PartScope/PartScope). Each model pairs its geometry with the dimensions, mounting information, evidence and credits available for that revision.

[![CI](https://github.com/PartScope/PartScope-Models/actions/workflows/ci.yml/badge.svg?event=pull_request)](https://github.com/PartScope/PartScope-Models/actions/workflows/ci.yml)　[Browse by category](https://partscope-models.madtom.us/?lang=en)　·　[Request a part or a build](https://github.com/PartScope/PartScope-Models/issues/new?template=request.yml)　·　[Report a model issue](https://github.com/PartScope/PartScope-Models/issues/new?template=model-fix.yml)

## Inspect a part

[Take apart the Noctua NH-C14S](https://partscope.madtom.us/?lang=en#nh-c14s). Select **Exploded view** and follow the six heat pipes from the base to the fins. The fan and clips have their own geometry. [Try the cooler in an ITX build](https://partscope.madtom.us/?lang=en#build/demo/nh-c14s) to see how orientation changes the space above the memory.

[![Exploded view of an NH-C14S showing the fin stack, heat pipes, fan, clips and mounting parts](docs/media/detail.jpg)](https://partscope.madtom.us/?lang=en#nh-c14s)

## Test a drive cage

Open the [ICY DOCK MB218E5P-B](https://partscope.madtom.us/?lang=en#icydock-mb218e5p-b), choose a tray and install a D7-PS1010. Use **Fill 7 empty bays** to see the eight drives together. The atlas remembers your tray selection separately from the PC builder. Check the host lanes, cabling and power against the actual hardware.

[![Eight Solidigm E1.S SSDs installed in an ICY DOCK cage, with the individual tray selector open](docs/media/drives.jpg)](https://partscope.madtom.us/?lang=en#icydock-mb218e5p-b)

## Get just the model you need

| Goal | Method |
| --- | --- |
| View in a browser | The [atlas](https://partscope.madtom.us/?lang=en) reads [catalog.json](https://partscope-models.madtom.us/catalog.json) and downloads geometry as needed. English descriptions are a separate download. Missing translations fall back to the source text. |
| Install locally | Download a single `.psmodel` from [Releases](https://github.com/PartScope/PartScope-Models/releases/latest), check its digest in `SHA256SUMS` and import it in [Packages](http://127.0.0.1:5230/#packages) in the [local app](https://github.com/PartScope/PartScope/blob/main/docs/install-models.md). |
| Edit a source model | Use Git with [Node.js](.node-version) and npm 11. A sparse checkout can fetch the tools and one model. Regular Git is sufficient. |

```sh
git clone --filter=blob:none --sparse https://github.com/PartScope/PartScope-Models.git
cd PartScope-Models
git sparse-checkout set tools tests models/cooler/nh-c14s
npm ci
npm run unpack -- nh-c14s
```

Open `edits/nh-c14s/` to inspect the decompressed GLB and its metadata. Source folders under `models/<category>/<id>/` store GLB files with lossless Brotli compression. Some processors, GPUs and fans use declarative recipes. Private jobs, reference photo collections and original authoring scenes are excluded.

## Contribute a correction

1. Identify the exact revision. Cite a manual page, photograph or video timestamp and label uncertain dimensions.
2. Follow the [editing guide](CONTRIBUTING.md) and [modeling skill](.agents/skills/partscope-modeling/SKILL.md). For an English label, edit the matching entry in [locales/en](locales/en/) without changing the model version.
3. Check the part by itself and in a build. Include the test configuration and any remaining uncertainty in your pull request.

For the complete library, run `git sparse-checkout disable` if needed. Then run `npm run list`, `npm run verify` and `npm run build:cloud`. The public catalog is in `dist/`. [Cross-repository checks](CONTRIBUTING.md#before-a-pull-request) use a separate checkout of the app.

<details>
<summary>Reproduce a released package</summary>

Check out the release tag, use the pinned Node.js version and run `npm ci` followed by `npm run bundle -- nh-c14s`. Compare the resulting `.psmodel` under `packages/` with the release's `SHA256SUMS`. Each online geometry object has its own digest. For the original `v1.0.0` tools, set the build time zone to UTC for reproducible ZIP timestamps. Current tooling normalizes them.

</details>

## Credits and licenses

Original models are shared under [CC BY-SA 4.0](LICENSE). The build tools use [AGPL-3.0-only](LICENSE-CODE). Keep the author credit, source and license links, and describe your changes. Review the model’s `credits.json` and `licenses/` alongside [NOTICE.md](NOTICE.md) for third-party terms and exceptions.
