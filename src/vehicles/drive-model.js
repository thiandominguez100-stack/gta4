import { approach, clamp } from '../core/math.js';

/**
 * Stable arcade-style road-car controller.
 * forwardSpeed is positive when moving along the car's local -Z axis.
 */
export function stepDriveModel({
  forwardSpeed = 0,
  lateralSpeed = 0,
  throttle = 0,
  steering = 0,
  brake = false,
  deltaTime = 1 / 60
} = {}) {
  const dt = clamp(Number.isFinite(deltaTime) ? deltaTime : 0, 0, 0.05);
  const input = clamp(Number.isFinite(throttle) ? throttle : 0, -1, 1);
  const steer = clamp(Number.isFinite(steering) ? steering : 0, -1, 1);
  let speed = Number.isFinite(forwardSpeed) ? forwardSpeed : 0;

  if (brake) {
    speed = approach(speed, 0, 24 * dt);
  } else if (input > 0) {
    const reversing = speed < -0.15;
    speed = approach(speed, 27, (reversing ? 17 : 8) * dt);
  } else if (input < 0) {
    const changingToReverse = speed > 0.15;
    speed = approach(speed, -8, (changingToReverse ? 17 : 6) * dt);
  } else {
    speed = approach(speed, 0, 1.4 * dt);
  }

  // Strong but gradual lateral grip keeps steering predictable.
  const sideSpeed = (Number.isFinite(lateralSpeed) ? lateralSpeed : 0) * Math.exp(-12 * dt);
  const steeringAuthority = clamp(Math.abs(speed) / 2.2, 0, 1);
  const reverseFactor = speed >= 0 ? 1 : -1;
  const yawRate = -steer * 1.35 * steeringAuthority * reverseFactor;

  return {
    forwardSpeed: speed,
    lateralSpeed: sideSpeed,
    yawRate
  };
}
