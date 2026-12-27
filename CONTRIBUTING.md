# Contributing a model

**English** · [简体中文](CONTRIBUTING.zh-CN.md)

Start with the exact part number, hardware revision and what you can verify. [Report an issue](https://github.com/PartScope/PartScope-Models/issues/new/choose) if you have a correction or request. To send files, fork this repository and branch from `main`. Check out [PartScope](https://github.com/PartScope/PartScope) alongside `PartScope-Models` and run `npm ci` in each. If the folders have other names, point `PARTSCOPE_APP` to the application root.

## Edit an existing model

```sh
npm run unpack -- nh-c14s
```

1. Edit the GLB, metadata or recipe in `edits/nh-c14s/`. Keep glTF coordinates for geometry and millimeters for mounting data. Update `sources.json`, label uncertain dimensions and check alignment in both the atlas and the builder.
2. Increment the three-part version in `manifest.json` and keep its `files` paths in sync. The packer computes compressed digests. Keep prior authors, revisions, licenses and third-party notices. Add your credit and a description of the changes to `credits.json` and `licenses/NOTICE.txt`.
3. Run the packer below. It writes to `edits/prepared/cooler/nh-c14s/` by default and refuses to overwrite an existing directory. Review the manifest and compare this **one model folder** with `models/cooler/nh-c14s/` before applying changes. Check for obsolete files.
4. Refit any affected parts. Repeat the measurements before updating a contact report for a new geometry version.

```sh
npm run pack -- edits/nh-c14s
npm run verify
npm run bundle -- nh-c14s
```

## Add a model

Follow the [modeling guide](https://github.com/PartScope/PartScope/blob/main/docs/partscope-modeling/SKILL.md) and [package specification](https://github.com/PartScope/PartScope/blob/main/docs/model-packages.md). In the application repository, run `npm run model -- check <directory>` on the unpacked public package. For a `.psmodel` file, run `npm run model -- unpack <file> --out <new-directory>` first.

Confirm you can share the original work under CC BY-SA 4.0. In this repository, supply your public author credit and change description.

```sh
npm run import -- ../my-model --author "Public name" --changes "Initial model and measured fit" --license CC-BY-SA-4.0
```

Add a `--credit` for each third-party component, including source, license, changes and any required license files. The importer reads the original, checks public scope and adds default groups and cameras to a copy of a plain GLB. Inspect the files, attribution, evidence links and local path references under `edits/prepared/<category>/<id>/`. Copy only the reviewed directory into `models/`. Retain the original credits and source links.

## Correct an English label

Choose the relevant file in [locales/en](locales/en/). Each key is the exact original string. Change its value to plain English, preserving identifiers, units, numerical values and any uncertainty. Product names for the website live in `names.json`. Each key must appear in just one file. The build includes only strings present in the selected public models. English descriptions are an optional, content-addressed download and the viewer falls back to the original text. A label correction alone needs no geometry version change.

## Before a pull request

```sh
npm run verify
npm run test:contract
npm run build:cloud
npm run bundle
npm run test:installed
```

- Use the full checkout with dependencies installed in both repositories. Contract tests check imports, attribution and exclusions, then compare installed and remote metadata for each model. Keep only current packages in `packages/` for the isolated installation test.
- CI opens the staged registry and checks on-demand loading and offline reload in Chrome. To reproduce it, set `PARTSCOPE_APP` to a disposable application checkout with dependencies installed. After building the directory, run `node tests/reader.mjs`. This rewrites its `apps/web/dist-public/` with a temporary local URL. Set `PS_CHROME=msedge` for Edge or `PS_ALL=1` for a full offline test.
- Keep each stored file within 25 MiB, each unpacked file within 384 MiB and each unpacked model within 768 MiB. Preserve mounting surfaces, holes, clearance and moving parts in lightweight meshes.
- Cite manual pages and timestamps from matching revisions. Include original renders, test steps and remaining uncertainties. Exclude private files, serial numbers, executables and any photos, brand assets, manufacturer CAD or client files you cannot redistribute.
- Scope the pull request to the relevant model, translations or tooling. Leave out `edits/`, `dist/` and `packages/`. Resolve reviews and pass the required checks. Merging to `main` publishes the online directory. Release tags are managed separately.
