import test from 'node:test';
import assert from 'node:assert/strict';
import { stepDriveModel } from '../src/vehicles/drive-model.js';

test('W accelerates forward and speed remains capped', () => {
  let speed = 0;
  for (let i = 0; i < 600; i++) {
    speed = stepDriveModel({ forwardSpeed: speed, throttle: 1, deltaTime: 1 / 60 }).forwardSpeed;
  }
  assert.ok(speed > 0);
  assert.ok(speed <= 27);
});

test('S moves the car backwards from rest', () => {
  const result = stepDriveModel({ forwardSpeed: 0, throttle: -1, deltaTime: 1 / 60 });
  assert.ok(result.forwardSpeed < 0);
});

test('brake reduces forward and reverse speed toward zero', () => {
  const forward = stepDriveModel({ forwardSpeed: 12, brake: true, deltaTime: 0.1 });
  const reverse = stepDriveModel({ forwardSpeed: -6, brake: true, deltaTime: 0.1 });
  assert.ok(forward.forwardSpeed < 12 && forward.forwardSpeed > 0);
  assert.ok(reverse.forwardSpeed > -6 && reverse.forwardSpeed < 0);
});

test('D and A steer in opposite directions while moving forward', () => {
  const right = stepDriveModel({ forwardSpeed: 10, steering: 1, deltaTime: 1 / 60 });
  const left = stepDriveModel({ forwardSpeed: 10, steering: -1, deltaTime: 1 / 60 });
  assert.ok(right.yawRate < 0);
  assert.ok(left.yawRate > 0);
});

test('lateral sliding is damped each frame', () => {
  const result = stepDriveModel({ lateralSpeed: 8, deltaTime: 1 / 60 });
  assert.ok(result.lateralSpeed >= 0 && result.lateralSpeed < 8);
});
