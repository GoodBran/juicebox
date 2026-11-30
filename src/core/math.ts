/**
 * Core animation math utilities distilled from Part 1 (Particles & Motion Foundations).
 */

export function range(start: number, end?: number, step = 1): number[] {
  const output: number[] = [];
  let s = start;
  let e = end;
  if (e === undefined) {
    e = s;
    s = 0;
  }
  if (step === 0) return output;
  if (step > 0) {
    for (let i = s; i < e; i += step) output.push(i);
  } else {
    for (let i = s; i > e; i += step) output.push(i);
  }
  return output;
}

export function random(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function sample<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function clamp(val: number, min = 0, max = 1): number {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return Math.max(lo, Math.min(hi, val));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Linear interpolation from [currentScaleMin, currentScaleMax] onto [newScaleMin, newScaleMax].
 */
export function normalize(
  val: number,
  currentScaleMin: number,
  currentScaleMax: number,
  newScaleMin = 0,
  newScaleMax = 1,
): number {
  if (currentScaleMax === currentScaleMin) return newScaleMin;
  const standardNormalization = (val - currentScaleMin) / (currentScaleMax - currentScaleMin);
  return (newScaleMax - newScaleMin) * standardNormalization + newScaleMin;
}

export function clampedNormalize(
  val: number,
  currentScaleMin: number,
  currentScaleMax: number,
  newScaleMin = 0,
  newScaleMax = 1,
): number {
  return clamp(
    normalize(val, currentScaleMin, currentScaleMax, newScaleMin, newScaleMax),
    newScaleMin,
    newScaleMax,
  );
}

export function convertDegreesToRadians(angleInDegrees: number): number {
  return (angleInDegrees * Math.PI) / 180;
}

export function convertPolarToCartesian(
  angleInDegrees: number,
  distance: number,
): { x: number; y: number } {
  const rad = convertDegreesToRadians(angleInDegrees);
  return {
    x: Math.cos(rad) * distance,
    y: Math.sin(rad) * distance,
  };
}
