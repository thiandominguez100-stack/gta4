import { approach, clamp } from '../core/math.js';

export function readVehicleInput(keys) {
  const has = (code, alias) => keys.has(code) || keys.has(alias);
  return {
    throttle: (has('KeyW', 'ArrowUp') ? 1 : 0) - (has('KeyS', 'ArrowDown') ? 1 : 0),
    steering: (has('KeyD', 'ArrowRight') ? 1 : 0) - (has('KeyA', 'ArrowLeft') ? 1 : 0)
  };
}

/** Positive forward speed moves along the car's local -Z axis. */
export function stepDriveModel({
  forwardSpeed = 0, lateralSpeed = 0, throttle = 0, steering = 0,
  brake = false, deltaTime = 1 / 60
} = {}) {
  const dt = clamp(Number.isFinite(deltaTime) ? deltaTime : 0, 0, 0.05);
  const input = clamp(Number.isFinite(throttle) ? throttle : 0, -1, 1);
  const steer = clamp(Number.isFinite(steering) ? steering : 0, -1, 1);
  let speed = Number.isFinite(forwardSpeed) ? forwardSpeed : 0;
  if (brake) speed = approach(speed, 0, 24 * dt);
  else if (input > 0) speed = approach(speed, 27, (speed < -0.15 ? 17 : 8) * dt);
  else if (input < 0) speed = approach(speed, -8, (speed > 0.15 ? 17 : 6) * dt);
  else speed = approach(speed, 0, 1.4 * dt);
  const sideSpeed = (Number.isFinite(lateralSpeed) ? lateralSpeed : 0) * Math.exp(-12 * dt);
  const steeringAuthority = clamp(Math.abs(speed) / 2.2, 0, 1);
  const reverseFactor = speed >= 0 ? 1 : -1;
  const yawRate = -steer * 1.35 * steeringAuthority * reverseFactor;
  return { forwardSpeed: speed, lateralSpeed: sideSpeed, yawRate };
}
