---
name: partscope-modeling
description: Build, edit, validate or submit a PartScope hardware model with sources, interactive geometry, assembly anchors and credits. Use for new hardware, model fixes, compression, registry checks and model pull requests.
---

# PartScope modeling

Before modeling and release, read the [visual review checklist](https://github.com/PartScope/PartScope/blob/main/docs/partscope-modeling/references/visual-review.md). Apply common, category, included module and defect checks. Overview sheets are an initial screen only. For new and revised models provide matched references, details and independent review in the local proof/visual.json for the final export.

Read [CONTRIBUTING.md](../../../CONTRIBUTING.md). Use an adjacent PartScope checkout for the [workshop and per-category references](https://github.com/PartScope/PartScope/blob/main/docs/partscope-modeling/SKILL.md). Prefer the reader version pinned by this repository's CI for compatibility tests.

## Search completed products before making parts

List included fans, radiators, brackets and daughterboards by exact SKU and aliases. In `apps/workshop`, browse `node tools/ps-products.mjs --category fan`, then narrow down with `node tools/ps-products.mjs Mighty40 --hash`. Set `--library` for another installation or `--repo` for a Models checkout's `models` directory. Try shorter names and check unfinished stations before searching connectors with `node tools/ps-stock.mjs search KEYWORD`.

Check the side elevation as well as the top view for each I/O panel. Measure any rake from a dimensioned view or an orthogonal reference, mark inferred angles as estimates and align cutouts, sockets, buttons, PCB and cable exits to the same plane. Probe each opening along its insertion axis.

For AM5, check a closed, populated socket in section. Verify both pressure tongues land on the lower IHS shoulders while the cooler clears the frame and the contacts remain seated. Use the package contact plane as Z zero. Record a measured shoulder as `info.ihsShoulder = { z, slope }` at |X| = 17.75 mm with slope dZ/d|X|. Mark a board with modeled tongues `info.rules.frame.integralTabs = true` to avoid duplicate installed geometry. Verify both the full and lightweight assemblies.

Record candidates and reuse decisions in `plan.md`. Verify the revision, appearance, mounting holes, leads and rights. Pin the product ID, version, decoded GLB SHA-256, credits and matching assembly and viewer data. Keep draft measurements separate. Coordinate with an active author for pending work. Share the geometry between repeated instances and transform each instance's owners, rotor, lead exit and mounting frame separately. Model only verified differences, preserve replacement options and check spin, clearance and duplicate geometry in the assembly. For example, look up Mighty40 F220 twice in front and V180 once in back for HAF II 500.

## Evidence and design

- Identify the SKU, revision, color, region and included accessories. Compare official dimensions, photographs, manuals, and relevant assembly video timestamps. Mark what is inferred. Keep unlicensed originals out of the repository.
- Use mechanical datums in millimeters and document the conversion to glTF. Reuse matching standard parts. Separate covers, supports, fasteners, rotors, hubs, cage trays, optional parts, radiator and fans where needed. Never fake openings or moving parts with texture.
- For a case, model its actual teardown sequence, usable fasteners, adjustable rails, cable openings and tie points. Test the back panel, GPU bracket positions, cooler rotations and alternate fan thicknesses. Record rear routing channels and constraints for the solver, without prescribing one part-specific polyline. Verify both tubes, gravity direction, connector tangents and bend limits.
- Keep planar faces planar, split normals on hard edges and check holes, small lettering and curved blades under moving specular light. Render front, back, exploded and close-up views. Check picks, finish variants and replacement parts.
- In the builder, try a compatible assembly, a changed orientation and a documented collision. Re-test when changing the mesh. Retain old measurement references until the new geometry has been verified.
- Check each fan from a named side, including fans inside power supplies. Record the intake, airflow and leading edge. Prefer a rotation arrow or same-revision video. If inferred, check blade pitch near the root, middle and tip. A swept silhouette alone does not establish direction.
- Set the same explicit `rotors` in `assembly.json` under `info` and in the workbench viewer under `data`. Use the final GLB center in millimeters and a unit axis. Looking from its positive end, `sign: 1` is counterclockwise and `sign: -1` is clockwise. A legacy `shafts` pivot alone omits the direction. Verify signed motion of a blade over two nearby frames in the atlas and builder, including reduced geometry and a remount. Check the stationary frame and stopped state separately.

## Delivery

Use `npm run unpack -- <id>` for an existing model or `npm run import` for a new sealed public package. Preserve credits, include changes, raise the version and inspect the prepared directory before copying one model into `models/`. Never claim automatic verification proves redistribution rights or physical fit. Run the checks in the contribution guide and attach reproducible evidence in the PR.

## Moving hardware and cooling paths

- Check the manual for board-width adjustments before fitting a wide board. For a continuous 1:1 slide, declare `boardSlides[]` with `id`, `label`, `owners`, `baseWidth`, unit `axis`, positive `travel` (mm) and `source`. Register only linked moving parts, split keepouts around actual openings and leave the fixed rail on the tray. Check the default, intermediate and end positions, then change back to a narrow board. Verify board components, lock engagement, GPU support, wiring windows and plug access at each position. Document inferred travel separately. Do not approximate discrete stops with a continuous slide.
- Limit each riser position with `maxGpu` and `gpuD` when clearances differ. Only flexible host ends with evidence of travel can use `host.follow = {ids, axis, min, max}`. Test both PEG rows, perpendicular error and travel limits. Check cable slack and rear covers separately.
- With all cables enabled, measure the entire outside of each hose against each installed fan including its frame and swept blades. Replacing a display wire leaves the rotor installed. Verify removal, replacement and reinstallation in a populated build.
- External fan brackets use a measured `bracketReach` along `into` from the mounting face to the chassis wall. Preserve the exterior datum and a separate thickness limit. Retain the bracket with the fan and inspect the rear plugs and power lead in the assembled pose.
- If the riser host plug replaces a rear blank, declare `host.covers` with an offset in millimetres along the follow axis and the cover IDs for each opening. Include zero. Check that only the occupied blank is removed and that the plug cannot sit between openings. Keep the GPU-end covers independent.
- Check paired hoses against the physical lip of every opening, the side panel, the full swept fan volume and each other. Record the minimum surface clearance after subtracting the tube radius. A solved centerline alone cannot verify a folded edge.

## PCIe slot surveys and removable parts

Survey every front and rear PCIe socket, including chipset slots. Enter each seat in `rig.json` under `info.rules.frame.seats[id].at` and its survey in `info.expansionSlots`. A board with no sockets needs `noExpansionSlots` and a reason in `slotEvidence`.

- Separate wired `lanes`, physical `mechanical` width and `gen`. Record CPU dependencies, lane splits, M.2 exclusions and reduced link modes. Apply the same insertion test to GPUs and add-in cards. A full-length slot wired for ×4 can take an ×16 edge.
- Verify `open` with an end-on photo of the actual revision and a GLB section. Measure usable edge length from the leading end of the fingers along the slot to the first fixed obstruction. Record `maxLength` in mm for open slots and null for closed ones. Record the largest tested edge width in `maxEdge`. Check the insertion sweep and seated position against batteries, M.2 sockets, cooling bases, network modules, inductors, locks and solder joints. Check the card body separately.
- List removable trim, attached screws and pads by owner ID in `removableParts`. List permanent obstacles in `fixedBlockers`. Use disjoint arrays, even when empty. Record the manual page, photo angle and clearance measurement in `survey`. Keep these owners independently selectable in both exports. On insertion remove only the required covers and restore them on removal. Removing a cover must preserve any installed drive and all lane exclusions.
- Try short and long cards in each slot and swap the order of two GPUs. Verify slot covers, collisions, adjacent thickness, rear windows, cabling, link speed, bifurcation and saved builds. Regress the complete board library and keep evidence of accepted and blocked placements.

## Build footage, modes and cable routing

Watch an installation or teardown of the same case revision before modeling. Record the URL, type and a precise observation or timestamp in the station's `routing-guide.json` under `videos`. For every layout list the orientation, mounts, replacements, tradeoffs and checks in `modes`. Distinguish factory support, observed modifications and estimates. Check the riser host slot separately from rear window count and profile. Exercise sliding panels, removable racks, two radiators together and any displaced stock fans.

Cover atx, eps, gpu, pcie, sata, sataData, ac, pwm, pump, argb, usb2, usb3, typeE, audio, frontPanel, display, riser, hose and gpu-hose in `routes`. Provide the ordered passages and anchors in `via`, practical instructions in `route` and observed or inferred `basis`. Explain every inapplicable family with `na`. Transfer measured holes, rear channels, straps and keepouts to the solver. Run `node tools/ps-wiring.mjs products/<station> --guide`. Regress every case and layout, separating missing ports, disconnected lines, conductor length overruns, visible crossings, intersections and unknowns. Keep front, rear and connector close-ups.

## Raised badges and lettering

Check the mounting surface of each separate stroke, emblem, diffuser and hub badge. Record the supporting part and the contact geometry in the marks review. Derive each base from the local shell surface, including slopes, steps and bevels. Join contrasting finishes along a shared boundary. A carrier, standoff or adhesive layer needs visible evidence or an explicit estimate. Preserve cutouts and airflow.

Save a frontal comparison and grazing close-ups from both ends. Check each disconnected island against the exported support triangles in the full model and the installed asset. Report unsupported islands, maximum gap and any penetration, with the numerical tolerance. Test the installed, exploded and spinning states as applicable. Reject floating strokes and unsupported stacked layers even if the front view looks correct.

## Fan and radiator depth

Record the complete envelope in `thickness` and `stackDepth`. Register `padDepth` on each fan and each stock radiator fan in millimetres. It is the combined axial protrusion of compressible pads or seals beyond rigid contacts on both sides. A flush insert contributes zero. Measure from the actual frame, sleeves and hard bosses. Keep screw heads, grilles, reservoirs and spacers in the clearance budget. Never add the depth of fans arranged side by side. Check the thickest mounted station with original, mixed and replacement fans. Verify the boundary with pads shown and removed, and record the uncompressed specification separately.


## Factory fan hubs and prewired leads

Trace every included fan from the motor to its connector in same-revision rear build footage. Record the source, timestamp, factory state and optional kits. Distinguish direct headers, passive chains and a powered hub. A hub badge or an ARGB controller alone does not establish PWM support.

- For a powered PWM hub register `fanHub`, all keyed ports with position, axis, up, occupancy, tach and documented current limits, one `control` return to a real motherboard header and a `power` SATA inlet. Record lighting separately. Keep the SATA pigtail visible when stowing demonstration leads. Leave unverified limits unknown.
- Use `ports[].slots` for preferences. Bind each prewired fan with `ports[].factory` containing its unique `slot`, `source`, `grade` (observed or inferred) and `via` waypoints in installed case millimetres. Match both plug tangents after straight sections. Register the captive segment as `lead.fixed` up to `lead.at`. Keep the PSU cable bend volume and occupied trays explicit.
- Inspect both sides in the shipped viewer, with and without the radiator, fan swaps, disconnection, hub movement and blocked passages. Verify keyed seating and sweep full wire diameters through grommets, straps, hinges, tray walls and the top rail. Reuse a factory path only when the installed geometry, bends, length and neighbouring wires permit it. Prove a single board return and independent SATA power, release empty ports and report failed and unverified links separately.

## DIMM registration

Cross-check board and module against the memory modeling guide. Register the seated PCB edge and polarity with `at`, `axis` and `edgeTurn`. Measure the pad gap and mechanical notch independently. Check every substrate layer against the key and retain views of both latches and adjacent populated slots in full and compact geometry.

Record the actual pass-throughs, ties, factory hub and both ends of each lead from build or teardown footage for this layout. Check side, rear and close-up views with all stock fans, the chosen board and the GPU installed. Compare the length projected in front of the tray. Keep both halves of a split ATX loom in a common opening when every core can pass. Return left and right headers through nearby openings. A momentary dip behind the tray does not establish a good route. For a rotating fitting register the local pivot and axis, angle limits, swept radius, linked parts and evidence grade on each hose. Exercise both extremes, cross the two fittings as a negative test and check the seated ferrules and both swept hoses together. Test automatic rail travel and an explicit zero. Verify the rendered pose after reload.
