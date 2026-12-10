export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
export function approach(current, target, maxDelta) {
  const delta = target - current;
  if (Math.abs(delta) <= maxDelta) return target;
  return current + Math.sign(delta) * maxDelta;
}
export function normalizeXZ(x, z) {
  const length = Math.hypot(x, z);
  if (length < 1e-9) return { x: 0, z: 0 };
  return { x: x / length, z: z / length };
}
export function wrapAngle(angle) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}
export function dampAngle(current, target, smoothTime, deltaTime) {
  const safeTime = Math.max(0.0001, smoothTime);
  const alpha = 1 - Math.exp(-Math.max(0, deltaTime) / safeTime);
  return current + wrapAngle(target - current) * alpha;
}
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
