---
name: partscope-modeling
description: Build, edit, validate or submit a PartScope hardware model with sources, interactive geometry, assembly anchors and credits. Use for new hardware, model fixes, compression, registry checks and model pull requests.
---

# PartScope modeling

Read [CONTRIBUTING.md](../../../CONTRIBUTING.md). Use an adjacent PartScope checkout for the [workshop and per-category references](https://github.com/PartScope/PartScope/blob/main/docs/partscope-modeling/SKILL.md). Prefer the reader version pinned by this repository's CI for compatibility tests.

## Evidence and design

- Identify the SKU, revision, color, region and included accessories. Compare official dimensions, photographs, manuals, and relevant assembly video timestamps. Mark what is inferred. Keep unlicensed originals out of the repository.
- Use mechanical datums in millimeters and document the conversion to glTF. Reuse matching standard parts. Separate covers, supports, fasteners, rotors, hubs, cage trays, optional parts, radiator and fans where needed. Never fake openings or moving parts with texture.
- For a case, model its actual teardown sequence, usable fasteners, adjustable rails, cable openings and tie points. Test the back panel, GPU bracket positions, cooler rotations and alternate fan thicknesses. Record rear routing channels and constraints for the solver, without prescribing one part-specific polyline. Verify both tubes, gravity direction, connector tangents and bend limits.
- Keep planar faces planar, split normals on hard edges and check holes, small lettering and curved blades under moving specular light. Render front, back, exploded and close-up views. Check picks, finish variants and replacement parts.
- In the builder, try a compatible assembly, a changed orientation and a documented collision. Re-test when changing the mesh. Retain old measurement references until the new geometry has been verified.

## Delivery

Use `npm run unpack -- <id>` for an existing model or `npm run import` for a new sealed public package. Preserve credits, include changes, raise the version and inspect the prepared directory before copying one model into `models/`. Never claim automatic verification proves redistribution rights or physical fit. Run the checks in the contribution guide and attach reproducible evidence in the PR.
