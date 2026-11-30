import { describe, expect, it } from 'vitest';
import {
  clamp,
  clampedNormalize,
  convertPolarToCartesian,
  lerp,
  normalize,
  range,
} from '../src/core/math';
import { bakeLinearSpring, generateSpringCssToken, simulateSpring } from '../src/core/springs';
import { evaluateCubicBezier, scoreBezierMatch } from '../src/core/bezier';
import { parseSvgPathSteps } from '../src/core/pathParser';
import { parseRoute, routeToPath } from '../src/core/router';
import { buildSandboxSrcdoc } from '../src/core/sandbox';

describe('math utilities', () => {
  it('generates ranges cleanly', () => {
    expect(range(4)).toEqual([0, 1, 2, 3]);
    expect(range(2, 6)).toEqual([2, 3, 4, 5]);
    expect(range(0, 10, 3)).toEqual([0, 3, 6, 9]);
  });

  it('normalizes and clamps across scales', () => {
    expect(normalize(50, 0, 100, 0, 360)).toBe(180);
    expect(normalize(150, 0, 100, 0, 1)).toBe(1.5);
    expect(clampedNormalize(150, 0, 100, 0, 1)).toBe(1);
    expect(clampedNormalize(-20, 0, 100, 800, 100)).toBe(800);
    expect(clamp(5, 0, 3)).toBe(3);
    expect(lerp(10, 20, 0.25)).toBe(12.5);
  });

  it('converts polar coordinates to cartesian', () => {
    const right = convertPolarToCartesian(0, 100);
    expect(right.x).toBeCloseTo(100, 4);
    expect(right.y).toBeCloseTo(0, 4);

    const down = convertPolarToCartesian(90, 50);
    expect(down.x).toBeCloseTo(0, 4);
    expect(down.y).toBeCloseTo(50, 4);
  });
});

describe('spring physics & CSS linear() baker', () => {
  it('classifies underdamped vs overdamped springs and settles at 1', () => {
    const bouncy = simulateSpring({ stiffness: 250, damping: 10, mass: 1 });
    expect(bouncy.regime).toBe('underdamped');
    expect(bouncy.overshoot).toBeGreaterThan(10);
    expect(bouncy.samples[bouncy.samples.length - 1].y).toBe(1);

    const heavy = simulateSpring({ stiffness: 120, damping: 45, mass: 1 });
    expect(heavy.regime).toBe('overdamped');
    expect(heavy.overshoot).toBe(0);
  });

  it('bakes compact CSS linear() tokens with @supports fallback', () => {
    const baked = bakeLinearSpring({ stiffness: 235, damping: 11, mass: 1 });
    expect(baked.linearFunction.startsWith('linear(0,')).toBe(true);
    expect(baked.linearFunction.endsWith(', 1)')).toBe(true);
    expect(baked.stopCount).toBeGreaterThan(4);
    expect(baked.stopCount).toBeLessThan(80);

    const css = generateSpringCssToken('toast', { stiffness: 235, damping: 11, mass: 1 });
    expect(css).toContain('@supports (animation-timing-function: linear(0, 1))');
    expect(css).toContain('--spring-toast-time:');
  });
});

describe('cubic bezier evaluator & matcher', () => {
  it('evaluates linear and overshoot curves accurately', () => {
    expect(evaluateCubicBezier([0, 0, 1, 1], 0.5)).toBeCloseTo(0.5, 3);
    expect(evaluateCubicBezier([0.34, 1.56, 0.64, 1], 0.6)).toBeGreaterThan(1);
    expect(scoreBezierMatch([0.34, 1.56, 0.64, 1], [0.34, 1.56, 0.64, 1])).toBe(100);
    expect(scoreBezierMatch([0.1, 0.9, 0.2, 1], [0.9, 0.1, 0.9, 0.2])).toBeLessThan(40);
  });
});

describe('SVG path command parser', () => {
  it('tokenizes M, L, Q, C, A, and Z steps cleanly', () => {
    const steps = parseSvgPathSteps('M 2 12 L 18 12 A 5 5 0 0 0 6 12 Z');
    expect(steps.map((s) => s.command)).toEqual(['M', 'L', 'A', 'Z']);
    expect(steps[1].to).toEqual({ x: 18, y: 12 });
    expect(steps[2].to).toEqual({ x: 6, y: 12 });
    expect(steps[3].to).toEqual({ x: 2, y: 12 });
  });
});

describe('SPA router & sandbox builder', () => {
  it('parses clean paths, legacy hash paths, and falls back legacy /track/* to home', () => {
    expect(parseRoute('/')).toEqual({ view: 'home' });
    expect(parseRoute('/track/svg')).toEqual({ view: 'home' });
    expect(parseRoute('/trick/boops')).toEqual({ view: 'trick', id: 'boops' });
    expect(parseRoute('/', '#/arcade/spring-baker')).toEqual({
      view: 'arcade',
      tool: 'spring-baker',
    });
    expect(routeToPath({ view: 'toolkit' })).toBe('/toolkit');
  });

  it('builds isolated srcdoc with escaped script/style closing tags', () => {
    const doc = buildSandboxSrcdoc(
      { html: '<button>Hi</button>', css: 'body { color: red; }', js: 'console.log("</script>");' },
      { dark: true, channelId: 'test-1' },
    );
    expect(doc).toContain('convertPolarToCartesian');
    expect(doc).not.toContain('console.log("</script>")');
  });
});
