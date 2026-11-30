/**
 * Cubic Bézier timing-function math & curve similarity scorer for Match That Curve!
 */

export type CubicBezierTuple = [number, number, number, number];

export interface NamedCurve {
  id: string;
  label: string;
  tuple: CubicBezierTuple;
  useCase: string;
}

export const PRESET_CURVES: NamedCurve[] = [
  {
    id: 'linear',
    label: 'linear',
    tuple: [0, 0, 1, 1],
    useCase: 'Constant velocity — spinners, color shifts, progress bars.',
  },
  {
    id: 'ease-out',
    label: 'ease-out',
    tuple: [0, 0, 0.2, 1],
    useCase: 'Fast arrival, gentle settle — elements entering the screen or particles exploding.',
  },
  {
    id: 'ease-in',
    label: 'ease-in',
    tuple: [0.6, 0, 1, 1],
    useCase: 'Accelerates away — elements exiting the viewport or falling under gravity.',
  },
  {
    id: 'ease-in-out',
    label: 'ease-in-out',
    tuple: [0.42, 0, 0.58, 1],
    useCase: 'Symmetric acceleration — elements traveling from A to B already on screen.',
  },
  {
    id: 'snappy',
    label: 'Snappy UI',
    tuple: [0.16, 1, 0.3, 1],
    useCase: 'Crisp deceleration with zero bounce — drawers, popovers, hover reveals.',
  },
  {
    id: 'overshoot',
    label: 'Overshoot',
    tuple: [0.34, 1.56, 0.64, 1],
    useCase: 'Playful y > 1 pop — badges, icons, and joyful micro-interactions.',
  },
  {
    id: 'anticipate',
    label: 'Anticipation',
    tuple: [0.68, -0.55, 0.27, 1.55],
    useCase: 'Pulls back (y < 0) before lunging past the target — cartoon punch.',
  },
];

function sampleBezierCoord(a1: number, a2: number, u: number): number {
  // B(u) = 3(1-u)^2 u a1 + 3(1-u) u^2 a2 + u^3
  const inv = 1 - u;
  return 3 * inv * inv * u * a1 + 3 * inv * u * u * a2 + u * u * u;
}

function sampleBezierSlope(a1: number, a2: number, u: number): number {
  const inv = 1 - u;
  return 3 * inv * inv * a1 + 6 * inv * u * (a2 - a1) + 3 * u * u * (1 - a2);
}

/**
 * Evaluates cubic-bezier(x1, y1, x2, y2) at normalized time t in [0, 1].
 */
export function evaluateCubicBezier(tuple: CubicBezierTuple, t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const [x1, y1, x2, y2] = tuple;
  if (x1 === y1 && x2 === y2) return t;

  // Solve B_x(u) = t using Newton-Raphson with bisection fallback
  let u = t;
  for (let i = 0; i < 6; i++) {
    const err = sampleBezierCoord(x1, x2, u) - t;
    if (Math.abs(err) < 1e-6) break;
    const slope = sampleBezierSlope(x1, x2, u);
    if (Math.abs(slope) < 1e-6) break;
    u -= err / slope;
  }

  if (u < 0 || u > 1 || Math.abs(sampleBezierCoord(x1, x2, u) - t) > 1e-4) {
    let lo = 0;
    let hi = 1;
    u = t;
    for (let i = 0; i < 14; i++) {
      const x = sampleBezierCoord(x1, x2, u);
      if (Math.abs(x - t) < 1e-5) break;
      if (x < t) lo = u;
      else hi = u;
      u = (lo + hi) * 0.5;
    }
  }

  return sampleBezierCoord(y1, y2, u);
}

/**
 * Returns an accuracy score in [0, 100] comparing how visually close two curves are across 40 samples.
 */
export function scoreBezierMatch(target: CubicBezierTuple, guess: CubicBezierTuple): number {
  const steps = 40;
  let sumSq = 0;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const diff = evaluateCubicBezier(target, t) - evaluateCubicBezier(guess, t);
    sumSq += diff * diff;
  }
  const rmse = Math.sqrt(sumSq / (steps - 1));
  // RMSE of 0 -> 100%, RMSE of 0.35 -> 0%
  return Math.max(0, Math.min(100, Math.round((1 - rmse / 0.35) * 100)));
}

export function formatCubicBezier(tuple: CubicBezierTuple): string {
  return `cubic-bezier(${tuple.map((n) => Number(n.toFixed(2))).join(', ')})`;
}
