// SPDX-License-Identifier: AGPL-3.0-only
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

function read(model, entry) {
  return JSON.parse(readFileSync(new URL('../models/' + model + '/' + entry + '.json', import.meta.url)))
}

test('both LC1 elbows have an axis at the bearing and rotate the matching part', () => {
  const model = 'cooler/noctua-nl-lc1-36'
  const { contact, zones, radiator } = read(model, 'assembly').info
  const owners = new Set(read(model, 'viewer').data.components.map((p) => p.id))
  assert.equal(radiator.hoses.length, 2)
  for (const { swivel, fromOwner, from, length, radius, minBendRadius } of radiator.hoses) {
    assert.deepEqual([length, radius, minBendRadius], [410, 6.25, 26])
    assert.ok(swivel && swivel.min <= 0 && swivel.max >= 50)
    assert.deepEqual(swivel.axis, [0, -1, 0])
    assert.deepEqual(swivel.parts, [fromOwner])
    assert.ok(owners.has(fromOwner))
    const seat = zones.find((z) => z.id === fromOwner)
    swivel.pivot.forEach((x, i) => {
      assert.ok(x - contact[i] >= seat.min[i] && x - contact[i] <= seat.max[i])
      assert.ok(Math.abs(from[i] - x - (i === 2 ? 28 : 0)) < .001)
    })
  }
})

test('published controllers follow the emitting parts and retain their source notes', () => {
  for (const [model, count, mode, parts] of [
    ['chassis/lian-li-sup-01', 47, 'morph', ['underline', 'cap-light']],
    ['gpu/sapphire-nitro-rx-9070-xt', 28, 'rainbow', ['led', 'light']],
  ]) {
    const { skill: { lighting }, components } = read(model, 'viewer').data
    assert.deepEqual(lighting.strips.flatMap((s) => s.owners), parts)
    assert.equal(lighting.strips.reduce((a, s) => a + s.count, 0), count)
    for (const id of parts) assert.ok(components.some((p) => p.id === id && p.kind === 'light'))
    assert.equal(lighting.controller.modes[0], mode)
    assert.ok(lighting.sources.length >= 2 && lighting.notes)
  }
})
