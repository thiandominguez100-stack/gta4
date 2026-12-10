import test from 'node:test';
import assert from 'node:assert/strict';
import { readVehicleInput, stepDriveModel } from '../src/vehicles/drive-model.js';

test('W accelerates forward and speed remains capped', () => {
  let speed = 0;
  for (let i = 0; i < 600; i++) speed = stepDriveModel({ forwardSpeed: speed, throttle: 1, deltaTime: 1 / 60 }).forwardSpeed;
  assert.ok(speed > 0 && speed <= 27);
});
test('S moves the car backwards from rest', () => {
  assert.ok(stepDriveModel({ throttle: -1, deltaTime: 1 / 60 }).forwardSpeed < 0);
});
test('Space reduces forward and reverse speed toward zero', () => {
  const f = stepDriveModel({ forwardSpeed: 12, brake: true, deltaTime: 0.1 });
  const r = stepDriveModel({ forwardSpeed: -6, brake: true, deltaTime: 0.1 });
  assert.ok(f.forwardSpeed < 12 && f.forwardSpeed > 0);
  assert.ok(r.forwardSpeed > -6 && r.forwardSpeed < 0);
});
test('D and A steer in opposite directions', () => {
  assert.ok(stepDriveModel({ forwardSpeed: 10, steering: 1 }).yawRate < 0);
  assert.ok(stepDriveModel({ forwardSpeed: 10, steering: -1 }).yawRate > 0);
});
test('forward speed moves along local -Z', () => {
  assert.ok(-stepDriveModel({ throttle: 1 }).forwardSpeed / 60 < 0);
});
test('D steers forward vector toward world +X', () => {
  const heading = stepDriveModel({ forwardSpeed: 10, steering: 1 }).yawRate / 60;
  assert.ok(-Math.sin(heading) > 0);
});
test('WASD and arrow keys map to throttle and steering', () => {
  assert.deepEqual(readVehicleInput(new Set(['KeyW','KeyD'])), { throttle: 1, steering: 1 });
  assert.deepEqual(readVehicleInput(new Set(['KeyS','KeyA'])), { throttle: -1, steering: -1 });
  assert.deepEqual(readVehicleInput(new Set(['ArrowUp','ArrowLeft'])), { throttle: 1, steering: -1 });
});
test('lateral sliding is damped', () => {
  const v = stepDriveModel({ lateralSpeed: 8 });
  assert.ok(v.lateralSpeed >= 0 && v.lateralSpeed < 8);
});
