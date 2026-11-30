/**
 * Real spring physics solver (RK4 numerical integration) + CSS linear() baker.
 */

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
  initialVelocity?: number;
}

export interface SpringSample {
  /** Normalized time in [0, 1] */
  t: number;
  /** Time in seconds */
  seconds: number;
  /** Displacement where 0 = start, 1 = target */
  y: number;
  /** Velocity in units/sec */
  v: number;
}

export interface SpringSimulation {
  samples: SpringSample[];
  durationMs: number;
  overshoot: number;
  dampingRatio: number;
  regime: 'underdamped' | 'critically-damped' | 'overdamped';
}

export function getDampingRatio(config: SpringConfig): number {
  const { stiffness, damping, mass } = config;
  const critical = 2 * Math.sqrt(Math.max(1, stiffness) * Math.max(0.05, mass));
  return damping / critical;
}

/**
 * Integrates x'' = (-k*(x - 1) - c*x') / m from x(0)=0, x'(0)=initialVelocity until settled.
 */
export function simulateSpring(config: SpringConfig, maxDurationSec = 6): SpringSimulation {
  const k = Math.max(1, config.stiffness);
  const c = Math.max(0.5, config.damping);
  const m = Math.max(0.05, config.mass);
  const dt = 1 / 240; // 240Hz RK4 for high accuracy

  let x = 0;
  let v = config.initialVelocity ?? 0;
  let t = 0;
  let maxY = 0;

  const raw: Array<{ seconds: number; y: number; v: number }> = [{ seconds: 0, y: 0, v }];

  const accel = (pos: number, vel: number) => (-k * (pos - 1) - c * vel) / m;

  const restPosTol = 0.0015;
  const restVelTol = 0.005;
  let settledFrames = 0;

  while (t < maxDurationSec) {
    const a1 = accel(x, v);
    const v1 = v;

    const a2 = accel(x + 0.5 * dt * v1, v + 0.5 * dt * a1);
    const v2 = v + 0.5 * dt * a1;

    const a3 = accel(x + 0.5 * dt * v2, v + 0.5 * dt * a2);
    const v3 = v + 0.5 * dt * a2;

    const a4 = accel(x + dt * v3, v + dt * a3);
    const v4 = v + dt * a3;

    x += (dt / 6) * (v1 + 2 * v2 + 2 * v3 + v4);
    v += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
    t += dt;

    if (x > maxY) maxY = x;
    raw.push({ seconds: t, y: x, v });

    if (Math.abs(x - 1) < restPosTol && Math.abs(v) < restVelTol) {
      settledFrames++;
      if (settledFrames >= 12) break;
    } else {
      settledFrames = 0;
    }
  }

  const totalSec = Math.max(dt, raw[raw.length - 1].seconds);
  const samples: SpringSample[] = raw.map((pt, idx) => ({
    t: idx === raw.length - 1 ? 1 : pt.seconds / totalSec,
    seconds: pt.seconds,
    y: idx === raw.length - 1 ? 1 : pt.y,
    v: pt.v,
  }));

  const ratio = getDampingRatio(config);
  const regime =
    ratio < 0.96 ? 'underdamped' : ratio > 1.04 ? 'overdamped' : 'critically-damped';

  return {
    samples,
    durationMs: Math.round(totalSec * 1000),
    overshoot: Math.max(0, Math.round((maxY - 1) * 100)),
    dampingRatio: Number(ratio.toFixed(2)),
    regime,
  };
}

/**
 * Ramer-Douglas-Peucker simplification for baking compact CSS linear() stops.
 */
function simplifyCurve(
  points: Array<{ t: number; y: number }>,
  tolerance: number,
): Array<{ t: number; y: number }> {
  if (points.length <= 2) return points;

  const first = points[0];
  const last = points[points.length - 1];
  let maxDist = 0;
  let index = 0;

  const dx = last.t - first.t;
  const dy = last.y - first.y;
  const denom = Math.hypot(dx, dy) || 1;

  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    const dist = Math.abs(dy * p.t - dx * p.y + last.t * first.y - last.y * first.t) / denom;
    if (dist > maxDist) {
      maxDist = dist;
      index = i;
    }
  }

  if (maxDist > tolerance) {
    const left = simplifyCurve(points.slice(0, index + 1), tolerance);
    const right = simplifyCurve(points.slice(index), tolerance);
    return [...left.slice(0, -1), ...right];
  }
  return [first, last];
}

export interface BakedLinearSpring {
  linearFunction: string;
  durationMs: number;
  stopCount: number;
  simulation: SpringSimulation;
}

export function bakeLinearSpring(
  config: SpringConfig,
  tolerance = 0.004,
): BakedLinearSpring {
  const simulation = simulateSpring(config);
  const pts = simulation.samples.map((s) => ({ t: s.t, y: s.y }));
  const simplified = simplifyCurve(pts, tolerance);

  const stops = simplified.map((pt, i) => {
    const val = Number(pt.y.toFixed(3));
    if (i === 0) return '0';
    if (i === simplified.length - 1) return '1';
    const pct = Number((pt.t * 100).toFixed(1));
    return `${val} ${pct}%`;
  });

  return {
    linearFunction: `linear(${stops.join(', ')})`,
    durationMs: simulation.durationMs,
    stopCount: stops.length,
    simulation,
  };
}

/**
 * Emits the progressive-enhancement CSS custom-property spring pattern.
 */
export function generateSpringCssToken(name: string, config: SpringConfig): string {
  const baked = bakeLinearSpring(config);
  const safeName = name.replace(/[^a-z0-9-]/gi, '-').toLowerCase() || 'bouncy';
  const fallbackMs = Math.min(450, Math.max(220, Math.round(baked.durationMs * 0.45)));
  return `:root {
  /* Fallback for older browsers without linear() */
  --spring-${safeName}: cubic-bezier(0.34, 1.56, 0.64, 1);
  --spring-${safeName}-time: ${fallbackMs}ms;

  @supports (animation-timing-function: linear(0, 1)) {
    /* stiffness: ${config.stiffness}, damping: ${config.damping}, mass: ${config.mass} (${baked.stopCount} stops) */
    --spring-${safeName}: ${baked.linearFunction};
    --spring-${safeName}-time: ${baked.durationMs}ms;
  }
}

.target {
  transition: transform var(--spring-${safeName}-time) var(--spring-${safeName});
}`;
}
