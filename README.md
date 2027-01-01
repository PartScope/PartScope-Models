<a href="https://partscope.madtom.us/?lang=en#nh-c14s">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/media/cover-mobile.jpg">
    <img src="docs/media/cover.jpg" width="100%" alt="PartScope Models · Exploded view of the Noctua NH-C14S showing the fins, heat pipes, fan and mounting hardware">
  </picture>
</a>

<p align="center">
  <a href="https://partscope-models.madtom.us/?lang=en"><strong>Browse&nbsp;models</strong></a>  ·  <a href="https://github.com/PartScope/PartScope-Models/releases/latest">Get&nbsp;packages</a>  ·  <a href="https://partscope.madtom.us/?lang=en#build">PC&nbsp;builder</a>  ·  <a href="CONTRIBUTING.md">Contribute</a>  ·  <a href="README.zh-CN.md">简体中文</a>
</p>

**PartScope Models** contains the public models used by the [3D hardware atlas and PC builder](https://partscope.madtom.us/?lang=en). Each [model directory](models/cooler/nh-c14s/) includes the geometry, mounting data, measurements, references and credits for one hardware revision.

## A 115 mm cooler in a case with a 115 mm limit

[Open the NH-C14S](https://partscope.madtom.us/?lang=en#nh-c14s) and select **Exploded view** to see how the fan clips under the fins. With the fan underneath, the cooler is **115 mm** tall ([`info.size`](models/cooler/nh-c14s/assembly.json)). The FormD T1 Reference allows exactly **115 mm** ([`info.maxAir`](models/chassis/formd-t1-reference/assembly.json)).

<a href="https://partscope.madtom.us/?lang=en#build/demo/nh-c14s">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/media/detail-mobile.jpg">
    <img src="docs/media/detail.jpg" width="100%" alt="The NH-C14S with its fan below the fins is 115 mm tall. The FormD T1 Reference model has a 115 mm limit.">
  </picture>
</a>

[Open the T1 build](https://partscope.madtom.us/?lang=en#build/demo/nh-c14s) and select **View intersections**. There’s no spare height. The model also shows where the cooler intersects the rear frame and the AC inlet. Switch the inlet from bottom to top and see which intersection moves. Check the [cooler references](models/cooler/nh-c14s/sources.json) and [case references](models/chassis/formd-t1-reference/sources.json) for your revisions before buying parts.

## How many E1.S drives fit in one optical bay?

Open the [ICY DOCK MB218E5P-B](https://partscope.madtom.us/?lang=en#icydock-mb218e5p-b) and select **Drives installed**. Choose one tray, install a [Solidigm D7-PS1010](models/ssd/solidigm-d7-ps1010-e1s/), then select **Fill 7 empty bays**. You can still swap individual drives. The atlas saves this tray selection separately from your PC build.

<a href="https://partscope.madtom.us/?lang=en#icydock-mb218e5p-b">
  <picture>
    <source media="(max-width: 640px)" srcset="docs/media/drives-mobile.jpg">
    <img src="docs/media/drives.jpg" width="100%" alt="Eight Solidigm D7-PS1010 E1.S drives in the ICY DOCK MB218E5P-B, with all eight trays selected for use">
  </picture>
</a>

The [cage model](models/bay/icydock-mb218e5p-b/) shows tray positions and drive thickness. To run all eight drives, also check the backplane, host lanes, cabling and power.

## Get a single model

- **Browse online.** The [atlas](https://partscope.madtom.us/?lang=en) reads [catalog.json](https://partscope-models.madtom.us/catalog.json) and loads geometry on demand. English descriptions download separately. Missing translations fall back to the original text.
- **Install a package.** Download an individual `.psmodel` from [Releases](https://github.com/PartScope/PartScope-Models/releases/latest) and check its digest in `SHA256SUMS`. Start the [local application](https://github.com/PartScope/PartScope/blob/main/docs/install-models.md) and import it in [Packages](http://127.0.0.1:5230/#packages).
- **Get the current source.** Releases can lag behind the main branch. With Git, the [pinned Node.js version](.node-version) and npm 11, check out just the tools, tests and one cooler.

```sh
git clone --filter=blob:none --sparse https://github.com/PartScope/PartScope-Models.git
cd PartScope-Models
git sparse-checkout set tools tests models/cooler/nh-c14s
npm ci
npm run unpack -- nh-c14s
```

Open `edits/nh-c14s/` for the decompressed GLB files and metadata. To package the checked-out model, run `npm run bundle -- nh-c14s`. The package and digest appear in `packages/`. To package your own changes, follow the [editing guide](CONTRIBUTING.md#edit-an-existing-model).

<details>
<summary>File layout and release reproducibility</summary>

Source files live in `models/<category>/<id>/`. GLB files use lossless Brotli compression. Some processors, GPUs and fans use declarative recipes. The public repository excludes private jobs, reference photo collections and original authoring scenes.

Check out the release tag, use its pinned Node.js version and run `npm ci` followed by `npm run bundle -- nh-c14s`. Compare the resulting package against that release’s `SHA256SUMS`. Each online geometry file has its own digest. Use UTC when reproducing `v1.0.0` to match its ZIP timestamps. Current tools normalize them.

</details>

## Correct a model

[![CI](https://github.com/PartScope/PartScope-Models/actions/workflows/ci.yml/badge.svg?event=pull_request)](https://github.com/PartScope/PartScope-Models/actions/workflows/ci.yml) · [Contributing](CONTRIBUTING.md) · [Modeling skill](.agents/skills/partscope-modeling/SKILL.md) · [Report an issue](https://github.com/PartScope/PartScope-Models/issues/new?template=model-fix.yml) · [Request a part or build](https://github.com/PartScope/PartScope-Models/issues/new?template=request.yml)

1. Identify the exact model and revision. Cite a manual page, photograph or video timestamp. Distinguish measured dimensions from estimates.
2. Test the part alone and in a build. Include the configuration, results and remaining uncertainties in the pull request. For English-only corrections, edit [locales/en](locales/en/) and keep the model version.
3. Use a complete checkout for library checks. If needed, run `git sparse-checkout disable` first. Run `npm run list`, `npm run verify` and `npm run build:cloud`. The public catalog appears in `dist/`. [Cross-repository checks](CONTRIBUTING.md#before-a-pull-request) also need a separate [application checkout](https://github.com/PartScope/PartScope).

Original models and renders use [CC BY-SA 4.0](LICENSE). The build tools use [AGPL-3.0-only](LICENSE-CODE). Keep the author, source and license links, identify your changes and share adaptations under the same terms. Check each model’s `credits.json` and `licenses/` alongside the [notices](NOTICE.md) for third-party terms.
