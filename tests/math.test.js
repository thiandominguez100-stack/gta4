import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  approach,
  normalizeXZ,
  wrapAngle,
  dampAngle
} from '../src/core/math.js';

test('clamp keeps a value inside the supplied interval', () => {
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(4, 0, 10), 4);
  assert.equal(clamp(13, 0, 10), 10);
});

test('approach moves toward a target without overshooting', () => {
  assert.equal(approach(0, 10, 3), 3);
  assert.equal(approach(8, 10, 5), 10);
  assert.equal(approach(10, 0, 4), 6);
});

test('normalizeXZ returns a unit horizontal direction', () => {
  const direction = normalizeXZ(3, 4);
  assert.ok(Math.abs(direction.x - 0.6) < 1e-12);
  assert.ok(Math.abs(direction.z - 0.8) < 1e-12);
  assert.deepEqual(normalizeXZ(0, 0), { x: 0, z: 0 });
});

test('wrapAngle returns the shortest equivalent angle', () => {
  assert.ok(Math.abs(wrapAngle(Math.PI * 3) - Math.PI) < 1e-12);
  assert.ok(Math.abs(wrapAngle(-Math.PI * 3) + Math.PI) < 1e-12);
});

test('dampAngle takes the short route across the -PI/PI boundary', () => {
  const current = Math.PI - 0.1;
  const target = -Math.PI + 0.1;
  const next = dampAngle(current, target, 0.5, 1 / 60);
  assert.ok(next > current);
  assert.ok(next < Math.PI + 0.1);
});
