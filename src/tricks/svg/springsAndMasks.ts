import type { TrickDefinition } from '../../core/types';
import { bakeLinearSpring, generateSpringCssToken, simulateSpring } from '../../core/springs';
import { clamp } from '../../core/math';

export const svgSpringsAndMasksTricks: TrickDefinition[] = [
  // 19. Reusable Path Data & Unique IDs
  {
    id: 'reusable-path-data',
    number: 19,
    track: 'svg',
    title: 'Reusable Paths & IDs',
    subtitle: 'Share one `<path>` across multiple dashed rainbow layers using `<defs>`/`<use>`—without ID collisions.',
    badge: 'QUICK WIN',
    summary:
      'Instead of duplicating a huge `d="..."` string across 5 animated strokes, declare it once inside `<defs>` and instantiate it with `<use href="#id">`. Just remember: SVG IDs are document-global, so duplicate components must generate unique IDs!',
    whyItWorks:
      'Each `<use>` inherits the geometry while applying its own `stroke`, `stroke-dasharray`, and `--cycle-duration`. In React or multi-instance components, scope IDs with `useId()` or a counter so two icons don’t hijack each other’s `<defs>` or `<mask>`.',
    keyTakeaways: [
      'Define complex geometry once in `<defs><path id="arc" .../></defs>` and reuse with `<use href="#arc"/>`.',
      'Staggering `stroke-dasharray` and `stroke-dashoffset` animation speeds creates hypnotic rainbow bands.',
      'Warning: SVG `id` attributes are global across the entire page—always namespace or use `useId()`.',
    ],
    realWorldExamples: [
      {
        product: 'Vercel',
        where: 'Animated edge-network & deployment beams',
        detail:
          'Declares each curved connector path once in `<defs>` and layers a soft glowing base `<use>` beneath an animated dashed pulse `<use>` sharing the exact same coordinates.',
        url: 'https://vercel.com',
      },
      {
        product: 'ClickHouse',
        where: 'Multi-layer animated data pipeline diagrams',
        detail:
          'Reuses a single `<path>` across track, halo, and moving data-packet strokes while generating unique IDs per diagram so multiple SVGs on a page never collide.',
        url: 'https://clickhouse.com',
      },
      {
        product: 'React useId() Icon Systems',
        where: 'Multi-instance SVG badges & charts',
        detail:
          'Design systems scope `<defs>`, `<linearGradient>`, and `<mask>` IDs with React’s `useId()` so rendering the same icon twice never hijacks another instance’s fill or clip.',
        url: 'https://react.dev/reference/react/useId',
      },
    ],
    tags: ['svg', 'defs', 'use', 'unique-ids', 'react', 'quick-win'],
    hasAutoMotion: true,
    controls: [
      { type: 'range', key: 'speed', label: 'Cycle Speed', min: 0.4, max: 3, step: 0.2, defaultValue: 1.2, unit: '×' },
      { type: 'range', key: 'strokeWidth', label: 'Stroke Width', min: 4, max: 18, step: 1, defaultValue: 10, unit: 'px' },
    ],
    code: {
      html: `<svg viewBox="0 0 240 160" width="260" height="175" fill="none">
  <defs>
    <path id="rainbow-arc" d="M 30 130 A 90 90 0 0 1 210 130" />
  </defs>
  <use href="#rainbow-arc" class="band" stroke="#FB7185" stroke-dasharray="70 220" style="--dur: 2.2s"/>
  <use href="#rainbow-arc" class="band" stroke="#FBBF24" stroke-dasharray="55 235" style="--dur: 2.9s"/>
  <use href="#rainbow-arc" class="band" stroke="#38BDF8" stroke-dasharray="65 225" style="--dur: 3.6s"/>
  <use href="#rainbow-arc" class="band" stroke="#34D399" stroke-dasharray="45 245" style="--dur: 4.3s"/>
</svg>`,
      css: `.band {
  stroke-width: 12;
  stroke-linecap: round;
  animation: cycle var(--dur) linear infinite;
}
@keyframes cycle {
  to { stroke-dashoffset: -290; }
}`,
      js: `console.log('All 4 bands share a single <path id="rainbow-arc"> inside <defs>!');`,
      react: `import { useId } from 'react';

export function RainbowArc() {
  const id = useId(); // Prevents SVG ID collision when rendered multiple times!
  return (
    <svg viewBox="0 0 240 160" fill="none">
      <defs>
        <path id={id} d="M 30 130 A 90 90 0 0 1 210 130" />
      </defs>
      <use href={\`#\${id}\`} stroke="#FB7185" strokeDasharray="70 220" />
      <use href={\`#\${id}\`} stroke="#38BDF8" strokeDasharray="55 235" />
    </svg>
  );
}`,
    },
    mountStage(ctx) {
      const uid = `arc-${Math.random().toString(36).slice(2, 7)}`;
      const bands = [
        { color: '#FB7185', dash: '85 245', dur: 2400 },
        { color: '#FBBF24', dash: '65 265', dur: 3100 },
        { color: '#38BDF8', dash: '75 255', dur: 3800 },
        { color: '#34D399', dash: '50 280', dur: 4500 },
      ];
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4">
          <div class="rounded-2xl border border-white/15 bg-[#1E1A30]/75 px-6 py-4 shadow-[0_12px_28px_rgba(0,0,0,0.32)]">
            <svg viewBox="0 0 260 175" class="w-72 h-48 overflow-visible" fill="none">
              <defs>
                <path id="${uid}" d="M 30 140 A 100 100 0 0 1 230 140"/>
                <filter id="${uid}-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur"/>
                  <feMerge>
                    <feMergeNode in="blur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              <use href="#${uid}" stroke="rgba(250,247,240,0.12)" stroke-width="14" stroke-linecap="round"/>
              <g filter="url(#${uid}-glow)">
                ${bands
                  .map(
                    (b, i) =>
                      `<use href="#${uid}" data-band="${i}" stroke="${b.color}" stroke-dasharray="${b.dash}" stroke-linecap="round"/>`,
                  )
                  .join('')}
              </g>
              <circle cx="30" cy="140" r="5" fill="#FAF7F0" opacity="0.7"/>
              <circle cx="230" cy="140" r="5" fill="#FAF7F0" opacity="0.7"/>
            </svg>
          </div>
          <span class="ww-stage-pill text-[#FAF7F0]/85">Single <code class="text-[#FBBF24]">&lt;path id="${uid}"&gt;</code> instanced 5× via <code class="text-[#38BDF8]">&lt;use&gt;</code></span>
        </div>
      `;

      const els = Array.from(ctx.container.querySelectorAll<SVGUseElement>('[data-band]'));
      const anims = els.map((el, i) =>
        el.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -330 }], {
          duration: bands[i].dur,
          iterations: Infinity,
          easing: 'linear',
        }),
      );

      const sync = () => {
        const st = ctx.getState();
        const sw = Number(st.params.strokeWidth);
        const speed = Number(st.params.speed);
        els.forEach((el) => el.setAttribute('stroke-width', String(sw)));
        anims.forEach((a) => {
          a.playbackRate = speed * st.timeScale;
          if (st.paused || st.reducedMotion) a.pause();
          else a.play();
        });
        ctx.setMetric('Unique Def ID', `#${uid}`);
        ctx.setMetric('Active Layers', '4 animated + 1 track');
      };

      ctx.onUpdate(sync);
      ctx.onCleanup(() => anims.forEach((a) => a.cancel()));
      sync();
    },
  },

  // 20. Self-Drawing Path Trick
  {
    id: 'self-drawing-trick',
    number: 20,
    track: 'svg',
    title: 'Self-Drawing Paths',
    subtitle: 'Make signatures, swoops, progress rings, and neon wires draw themselves using `pathLength="1"`.',
    badge: 'CORE',
    summary:
      'Arguably the most iconic SVG animation trick: set a single giant dash equal to the path’s length (`stroke-dasharray`), offset it completely out of sight (`stroke-dashoffset`), then animate `stroke-dashoffset` down to `0`.',
    whyItWorks:
      'Instead of calling `path.getTotalLength()` in JavaScript for every shape, adding `pathLength="1"` tells the browser to normalize the path’s length to `1`—so `stroke-dasharray: 1` and `stroke-dashoffset: 1 → 0` works identically for *every* path!',
    keyTakeaways: [
      'Add `pathLength="1"` directly on `<path>` or `<circle>` to skip measuring pixel length in JS.',
      'Use `stroke-dasharray: 1.05` (slightly > 1) to prevent subpixel tip peeking at 0%.',
      'Works for handwritten swoops, circular progress gauges, and electrical current pulses.',
    ],
    realWorldExamples: [
      {
        product: 'ClickHouse',
        where: 'Homepage self-drawing architecture diagrams',
        detail:
          'Normalizes curved schematic wires with `pathLength="1"` so every connector path draws cleanly on scroll without hand-measuring pixel lengths in JavaScript.',
        url: 'https://clickhouse.com',
      },
      {
        product: 'Stripe Connect',
        where: 'Interactive payment-flow connector walkthroughs',
        detail:
          'Strokes curved routes between customer, platform, and merchant nodes by animating `stroke-dashoffset` from `1` to `0` for crisp directional storytelling.',
        url: 'https://stripe.com/connect',
      },
      {
        product: 'Apple Pay & Checkout',
        where: 'Self-drawing confirmation checkmarks',
        detail:
          'Sequentially strokes a circular ring followed by an inner checkmark path using normalized `stroke-dashoffset` to deliver immediate, satisfying confirmation.',
        url: 'https://www.apple.com/apple-pay/',
      },
    ],
    tags: ['svg', 'self-drawing', 'stroke-dasharray', 'stroke-dashoffset', 'pathLength'],
    controls: [
      {
        type: 'select',
        key: 'demo',
        label: 'Scene Preset',
        defaultValue: 'swoop',
        options: [
          { value: 'swoop', label: 'Signature Swoop' },
          { value: 'progress', label: 'Circular Progress Gauge' },
          { value: 'wiring', label: 'Electrical Wiring Pulse' },
        ],
      },
      { type: 'range', key: 'progress', label: 'Manual Scrub', min: 0, max: 100, step: 1, defaultValue: 100, unit: '%' },
      { type: 'range', key: 'duration', label: 'Draw Duration', min: 400, max: 2600, step: 100, defaultValue: 1200, unit: 'ms' },
      { type: 'action', key: 'redraw', label: '✎ Re-Draw Path' },
    ],
    code: {
      html: `<svg viewBox="0 0 280 120" width="280" height="120" fill="none">
  <!-- Background track -->
  <path d="M 20 90 C 60 15, 110 15, 130 65 S 195 105, 260 25"
        stroke="rgba(250,247,240,0.16)" stroke-width="10" stroke-linecap="round"/>
  <!-- Self-drawing foreground using pathLength="1" -->
  <path id="draw" pathLength="1"
        d="M 20 90 C 60 15, 110 15, 130 65 S 195 105, 260 25"
        stroke="#FB7185" stroke-width="10" stroke-linecap="round"/>
</svg>
<button id="go" style="margin-top:12px">✎ Draw Again</button>`,
      css: `#draw {
  stroke-dasharray: 1.04;
  stroke-dashoffset: 1.04;
  animation: drawIn 1200ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes drawIn {
  to { stroke-dashoffset: 0; }
}`,
      js: `const path = document.getElementById('draw');
document.getElementById('go').addEventListener('click', () => {
  path.style.animation = 'none';
  void path.getBoundingClientRect();
  path.style.animation = '';
});`,
    },
    mountStage(ctx) {
      const uid = `draw-${Math.random().toString(36).slice(2, 7)}`;
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4 w-full">
          <div class="w-full max-w-md rounded-2xl border border-white/15 bg-[#1E1A30]/75 px-5 py-3 shadow-[0_12px_28px_rgba(0,0,0,0.32)] flex items-center justify-center">
            <svg viewBox="0 0 340 160" class="w-full h-44 overflow-visible" fill="none" data-svg></svg>
          </div>
          <button type="button" class="nb-btn nb-btn-yellow nb-btn-sm nb-btn-pill" data-replay>✎ Replay Self-Draw</button>
        </div>
      `;
      const svg = ctx.container.querySelector<SVGSVGElement>('[data-svg]')!;
      const btn = ctx.container.querySelector<HTMLButtonElement>('[data-replay]')!;
      let activeAnim: Animation | null = null;
      let lastDemo = '';

      const renderScene = (shouldAnimate: boolean) => {
        const st = ctx.getState();
        const demo = String(st.params.demo);
        const pct = Number(st.params.progress);
        const dur = Math.round(Number(st.params.duration) / st.timeScale);

        if (demo !== lastDemo) {
          lastDemo = demo;
          if (demo === 'swoop') {
            svg.innerHTML = `
              <defs>
                <linearGradient id="${uid}-swoop" gradientUnits="userSpaceOnUse" x1="24" y1="122" x2="318" y2="28">
                  <stop offset="0%" stop-color="#FBBF24"/>
                  <stop offset="55%" stop-color="#FB923C"/>
                  <stop offset="100%" stop-color="#FB7185"/>
                </linearGradient>
                <filter id="${uid}-glow" x="-15%" y="-25%" width="130%" height="150%">
                  <feGaussianBlur stdDeviation="3.5" result="blur"/>
                  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>
              <path d="M 24 122 C 62 18, 112 22, 132 82 C 150 135, 185 18, 224 72 C 254 115, 286 68, 318 28"
                    stroke="rgba(250,247,240,0.12)" stroke-width="11" stroke-linecap="round"/>
              <path data-fg pathLength="1"
                    d="M 24 122 C 62 18, 112 22, 132 82 C 150 135, 185 18, 224 72 C 254 115, 286 68, 318 28"
                    stroke="url(#${uid}-swoop)" stroke-width="11" stroke-linecap="round" filter="url(#${uid}-glow)"/>
            `;
          } else if (demo === 'progress') {
            svg.innerHTML = `
              <defs>
                <linearGradient id="${uid}-prog" gradientUnits="userSpaceOnUse" x1="112" y1="22" x2="228" y2="138">
                  <stop offset="0%" stop-color="#34D399"/>
                  <stop offset="100%" stop-color="#38BDF8"/>
                </linearGradient>
                <filter id="${uid}-glow" x="-25%" y="-25%" width="150%" height="150%">
                  <feGaussianBlur stdDeviation="3.5" result="blur"/>
                  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>
              <circle cx="170" cy="80" r="58" stroke="rgba(250,247,240,0.12)" stroke-width="14"/>
              <circle data-fg pathLength="1" cx="170" cy="80" r="58" stroke="url(#${uid}-prog)" stroke-width="14"
                      stroke-linecap="round" transform="rotate(-90 170 80)" filter="url(#${uid}-glow)"/>
              <text data-pct x="170" y="88" text-anchor="middle" fill="#FAF7F0" font-family="monospace" font-size="26" font-weight="700">${pct}%</text>
            `;
          } else {
            svg.innerHTML = `
              <defs>
                <linearGradient id="${uid}-wire" gradientUnits="userSpaceOnUse" x1="20" y1="80" x2="320" y2="80">
                  <stop offset="0%" stop-color="#38BDF8"/>
                  <stop offset="55%" stop-color="#6366F1"/>
                  <stop offset="100%" stop-color="#C084FC"/>
                </linearGradient>
                <filter id="${uid}-glow" x="-15%" y="-25%" width="130%" height="150%">
                  <feGaussianBlur stdDeviation="3.5" result="blur"/>
                  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>
              <path d="M 20 80 L 90 80 L 115 35 L 155 125 L 195 35 L 235 125 L 260 80 L 320 80"
                    stroke="rgba(250,247,240,0.14)" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>
              <path data-fg pathLength="1"
                    d="M 20 80 L 90 80 L 115 35 L 155 125 L 195 35 L 235 125 L 260 80 L 320 80"
                    stroke="url(#${uid}-wire)" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" filter="url(#${uid}-glow)"/>
              <circle cx="20" cy="80" r="5" fill="#38BDF8"/>
              <circle cx="320" cy="80" r="5" fill="#C084FC"/>
            `;
          }
        }

        const fg = svg.querySelector<SVGGeometryElement>('[data-fg]')!;
        const pctTxt = svg.querySelector<SVGTextElement>('[data-pct]');
        if (pctTxt) pctTxt.textContent = `${pct}%`;

        activeAnim?.cancel();
        fg.style.strokeDasharray = '1.03';

        const targetOffset = 1.03 * (1 - pct / 100);
        if (shouldAnimate && !st.reducedMotion) {
          ctx.sound.playWhoosh(1.2);
          activeAnim = fg.animate(
            [{ strokeDashoffset: 1.03 }, { strokeDashoffset: targetOffset }],
            { duration: dur, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
          );
        } else {
          fg.style.strokeDashoffset = String(targetOffset);
        }

        const realPx = Math.round(fg.getTotalLength());
        ctx.setMetric('Real Length', `${realPx}px`);
        ctx.setMetric('Normalized pathLength', '1 (offset ' + targetOffset.toFixed(2) + ')');
      };

      btn.addEventListener('click', () => renderScene(true));
      ctx.onAction('redraw', () => renderScene(true));
      ctx.onUpdate(() => renderScene(false));
      ctx.onCleanup(() => activeAnim?.cancel());
      renderScene(true);
    },
  },

  // 21. Spring Physics Intuition (Stiffness, Damping, Mass)
  {
    id: 'spring-physics-intuition',
    number: 21,
    track: 'svg',
    title: 'Spring Physics Intuition',
    subtitle: 'Feel how `stiffness`, `damping`, and `mass` replace rigid durations with organic, interruptible physics.',
    badge: 'CORE',
    summary:
      'Unlike Bézier curves, real springs have no fixed duration—their motion emerges from Hooke’s law: `stiffness` (tension pulling toward target), `damping` (friction slowing wobble), and `mass` (inertia).',
    whyItWorks:
      'Higher stiffness snaps faster; lower damping bounces longer; heavier mass adds momentum and larger overshoot. Click or drag the target block repeatedly to feel true velocity-preserving interrupts!',
    keyTakeaways: [
      'Stiffness ↑ = snappier acceleration & higher bounce frequency.',
      'Damping ↑ = less oscillation (damping ratio ≥ 1 = zero overshoot).',
      'Mass ↑ = sluggish start, heavier overshoot, longer settle time.',
    ],
    realWorldExamples: [
      {
        product: 'Apple iOS Dynamic Island & Sheets',
        where: 'Interruptible gesture detents & morphs',
        detail:
          'Every swipe-up home transition, sheet snap, and Dynamic Island expansion uses a velocity-preserving spring so grabbing or reversing mid-flight feels natural.',
        url: 'https://developer.apple.com/videos/play/wwdc2023/10158/',
      },
      {
        product: 'Linear',
        where: 'Command palette, issue drawers & drag lists',
        detail:
          'Applies tuned high-stiffness springs to drawers and reordered rows so rapid keyboard or mouse interrupts redirect momentum cleanly without jitter.',
        url: 'https://linear.app',
      },
      {
        product: 'Raycast',
        where: 'Quick-launch overlays & panel transitions',
        detail:
          'Balances stiffness and damping near critical damping so utility panels snap into place responsively without sluggish easing curves or excessive bounce.',
        url: 'https://www.raycast.com',
      },
    ],
    tags: ['springs', 'physics', 'stiffness', 'damping', 'mass', 'rk4'],
    controls: [
      { type: 'range', key: 'stiffness', label: 'Stiffness (k)', min: 40, max: 600, step: 10, defaultValue: 220 },
      { type: 'range', key: 'damping', label: 'Damping (c)', min: 2, max: 50, step: 1, defaultValue: 12 },
      { type: 'range', key: 'mass', label: 'Mass (m)', min: 0.3, max: 3.5, step: 0.1, defaultValue: 1.0 },
      { type: 'action', key: 'flip', label: '⇄ Launch Spring' },
    ],
    code: {
      html: `<div class="track"><div class="mass" id="mass"></div></div>
<button id="go" style="margin-top:16px">Launch Real Physics Spring</button>`,
      css: `.track { width: 280px; height: 64px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.18); background: #1E1A30; position: relative; padding: 11px; }
.mass { width: 40px; height: 40px; border-radius: 12px; background: #FBBF24; box-shadow: 0 6px 16px rgba(251,191,36,0.35); }`,
      js: `const el = document.getElementById('mass');
let x = 0, v = 0, target = 0;
const stiffness = 220, damping = 12, mass = 1;

document.getElementById('go').addEventListener('click', () => {
  target = target === 0 ? 210 : 0; // Interrupt mid-flight — velocity is preserved!
});

let last = performance.now();
function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.032);
  last = now;
  const force = -stiffness * (x - target) - damping * v;
  v += (force / mass) * dt;
  x += v * dt;
  el.style.transform = \`translateX(\${x.toFixed(2)}px)\`;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="w-full max-w-lg flex flex-col gap-4 items-center">
          <div class="ww-stage-track w-full h-20 relative flex items-center px-5" data-track>
            <svg class="absolute inset-0 w-full h-full pointer-events-none" data-coil-svg>
              <circle cx="18" cy="40" r="4.5" fill="#38BDF8" opacity="0.85"/>
              <path data-coil fill="none" stroke="#38BDF8" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"
                    style="filter: drop-shadow(0 0 6px rgba(56, 189, 248, 0.45));"/>
            </svg>
            <button type="button" class="w-12 h-12 rounded-2xl border border-white/35 font-mono font-bold text-xs relative z-10 cursor-pointer flex items-center justify-center"
                    style="background: linear-gradient(145deg, #FDE68A, #FBBF24); color: #261605; box-shadow: 0 8px 20px rgba(251, 191, 36, 0.36), inset 0 1px 0 rgba(255,255,255,0.65);" data-mass>
              GO
            </button>
          </div>
          <svg viewBox="0 0 320 110" class="w-full h-28 rounded-2xl border border-white/15 bg-[#1E1A30]/85 shadow-[inset_0_2px_8px_rgba(0,0,0,0.32)]" data-plot>
            <line x1="0" y1="95" x2="320" y2="95" stroke="rgba(250,247,240,0.1)"/>
            <line x1="0" y1="35" x2="320" y2="35" stroke="rgba(251,191,36,0.32)" stroke-dasharray="4 4"/>
            <text x="8" y="29" fill="rgba(250,247,240,0.62)" font-size="10" font-family="monospace">target (1.0)</text>
            <path data-curve fill="none" stroke="#FB7185" stroke-width="3" stroke-linecap="round"
                  style="filter: drop-shadow(0 0 7px rgba(251, 113, 133, 0.5));"/>
          </svg>
          <span class="ww-stage-pill text-[#FAF7F0]/80">Spam-click the marigold mass mid-flight to feel momentum reverse!</span>
        </div>
      `;

      const track = ctx.container.querySelector<HTMLElement>('[data-track]')!;
      const massEl = ctx.container.querySelector<HTMLButtonElement>('[data-mass]')!;
      const coil = ctx.container.querySelector<SVGPathElement>('[data-coil]')!;
      const curve = ctx.container.querySelector<SVGPathElement>('[data-curve]')!;

      let pos = 0;
      let vel = 0;
      let target = 0;
      let raf = 0;
      let lastTs = performance.now();

      const updatePlot = () => {
        const st = ctx.getState();
        const sim = simulateSpring({
          stiffness: Number(st.params.stiffness),
          damping: Number(st.params.damping),
          mass: Number(st.params.mass),
        });
        const d = sim.samples
          .filter((_, i) => i % 2 === 0 || i === sim.samples.length - 1)
          .map((pt, idx) => {
            const px = pt.t * 320;
            const py = 95 - pt.y * 60;
            return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${clamp(py, 4, 106).toFixed(1)}`;
          })
          .join(' ');
        curve.setAttribute('d', d);
        ctx.setMetric('Settle Time', `${sim.durationMs}ms`);
        ctx.setMetric('Overshoot', `${sim.overshoot}%`);
        ctx.setMetric('Regime', `${sim.regime} (ζ=${sim.dampingRatio})`);
      };

      const flip = () => {
        const maxTravel = Math.max(140, track.clientWidth - 96);
        target = target > 10 ? 0 : maxTravel;
        ctx.sound.playBoop();
      };

      const tick = (now: number) => {
        const dtRaw = Math.min((now - lastTs) / 1000, 0.032);
        lastTs = now;
        const st = ctx.getState();
        const dt = dtRaw * st.timeScale;

        if (st.reducedMotion) {
          pos = target;
          vel = 0;
        } else {
          const k = Number(st.params.stiffness);
          const c = Number(st.params.damping);
          const m = Number(st.params.mass);
          // 2 substeps for stability at high stiffness
          const sub = dt / 2;
          for (let s = 0; s < 2; s++) {
            const a = (-k * (pos - target) - c * vel) / m;
            vel += a * sub;
            pos += vel * sub;
          }
        }

        massEl.style.transform = `translateX(${pos.toFixed(2)}px)`;
        // Draw zigzag spring coil from left anchor to mass
        const endX = 44 + pos;
        const segs = 12;
        let pathD = 'M 18 40';
        for (let i = 1; i < segs; i++) {
          const sx = 18 + ((endX - 18) * i) / segs;
          const sy = i % 2 === 0 ? 28 : 52;
          pathD += ` L ${sx.toFixed(1)} ${sy}`;
        }
        pathD += ` L ${endX.toFixed(1)} 40`;
        coil.setAttribute('d', pathD);

        raf = requestAnimationFrame(tick);
      };

      massEl.addEventListener('click', flip);
      ctx.onAction('flip', flip);
      ctx.onUpdate(updatePlot);
      updatePlot();
      raf = requestAnimationFrame(tick);
      ctx.onCleanup(() => cancelAnimationFrame(raf));
    },
  },

  // 22. CSS linear() Springs & @supports Pattern
  {
    id: 'css-linear-springs',
    number: 22,
    track: 'svg',
    title: 'CSS linear() Springs',
    subtitle: 'Bake real spring physics into pure CSS with `@supports`, `--spring-*-time`, and understand its interrupt limit.',
    badge: 'QUICK WIN',
    summary:
      'CSS `linear()` approximates any spring curve using piecewise points—letting pure CSS transitions bounce organically! Pair each spring with its matching duration token (`--spring-*-time`) and a `cubic-bezier()` fallback inside `@supports`.',
    whyItWorks:
      'Because CSS `linear()` is still time-based, interrupting it mid-bounce snaps awkwardly compared to a true JS physics spring. Use CSS `linear()` for quick fire-and-forget toasts and entrances; use JS springs for continuously interruptible drag/hover motion.',
    keyTakeaways: [
      'Always store BOTH `--spring-name` and `--spring-name-time` together—duration is baked into the curve!',
      'Provide a `cubic-bezier()` fallback before `@supports (animation-timing-function: linear(0, 1))`.',
      'Never apply bouncy `linear()` to `opacity` (values > 1 or < 0 cause abrupt clamping).',
    ],
    realWorldExamples: [
      {
        product: 'Sonner & Vercel Toasts',
        where: 'Spring-eased notification stacks',
        detail:
          'Fire-and-forget toast entrances and dismissals get snappy spring overshoot directly in CSS without spinning up a JavaScript physics loop for every alert.',
        url: 'https://sonner.emilkowal.ski',
      },
      {
        product: 'Open Props',
        where: 'Zero-JS CSS design-system spring tokens',
        detail:
          'Ships pre-baked `--ease-spring-1` through `--ease-spring-5` `linear()` tokens with progressive `@supports` fallbacks for buttons, badges, and micro-transitions.',
        url: 'https://open-props.style',
      },
      {
        product: 'Linear Easing Generator',
        where: 'Baked CSS spring micro-interactions',
        detail:
          'Design engineers export physics curves and matching `--spring-*-time` tokens into CSS variables for popovers, tooltips, and playful toggle switches.',
        url: 'https://linear-easing-generator.netlify.app',
      },
    ],
    tags: ['linear()', 'springs', 'css', '@supports', 'toast', 'quick-win'],
    controls: [
      { type: 'range', key: 'stiffness', label: 'Stiffness', min: 100, max: 480, step: 15, defaultValue: 235 },
      { type: 'range', key: 'damping', label: 'Damping', min: 6, max: 32, step: 1, defaultValue: 11 },
      { type: 'action', key: 'toast', label: '🔔 Pop Spring Toast' },
    ],
    code: {
      html: `<button id="pop">🔔 Trigger Spring Toast</button>
<div class="toast" id="toast">✓ Saved with CSS linear()!</div>`,
      css: `:root {
  --spring-bouncy: cubic-bezier(0.34, 1.56, 0.64, 1);
  --spring-bouncy-time: 360ms;

  @supports (animation-timing-function: linear(0, 1)) {
    --spring-bouncy: linear(0, 0.02 1%, 0.25 4.5%, 1.08 13.5%, 1.24 19%, 1.18 24%, 0.96 36%, 0.95 43%, 1.01 58%, 1);
    --spring-bouncy-time: 760ms;
  }
}
.toast {
  position: fixed; bottom: 16px; right: 16px;
  padding: 12px 18px; border-radius: 14px;
  background: #34D399; color: #06261A;
  box-shadow: 0 12px 26px rgba(0, 0, 0, 0.28); font-weight: 700;
  transform: translateY(120px);
  transition: transform var(--spring-bouncy-time) var(--spring-bouncy);
}
.toast.show { transform: translateY(0); }`,
      js: `const toast = document.getElementById('toast');
document.getElementById('pop').addEventListener('click', () => {
  toast.classList.toggle('show');
});`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="w-full max-w-lg flex flex-col gap-4 items-center">
          <div class="w-full flex flex-wrap items-center justify-between gap-3">
            <button type="button" class="nb-btn nb-btn-mint nb-btn-sm nb-btn-pill" data-toast-btn>🔔 Slide Toast In/Out</button>
            <span class="ww-stage-pill text-[#FAF7F0]/80" data-stops></span>
          </div>
          <div class="ww-stage-track w-full h-24 relative overflow-hidden flex items-center justify-center">
            <div class="px-5 py-3 rounded-2xl border border-white/25 font-semibold text-sm flex items-center gap-2"
                 style="background: linear-gradient(135deg, #FEF3C7, #FBBF24); color: #261605; box-shadow: 0 12px 26px rgba(0, 0, 0, 0.36); transform: translateY(110px);" data-toast-box>
              <span>⚡</span>
              <span>Baked CSS linear() Spring Notification!</span>
            </div>
          </div>
          <pre class="w-full text-[11px] font-mono p-3.5 rounded-xl border border-white/15 bg-[#161226]/90 text-[#38BDF8] shadow-[inset_0_2px_6px_rgba(0,0,0,0.3)] overflow-x-auto m-0 max-h-32" data-snippet></pre>
        </div>
      `;

      const btn = ctx.container.querySelector<HTMLButtonElement>('[data-toast-btn]')!;
      const toastBox = ctx.container.querySelector<HTMLElement>('[data-toast-box]')!;
      const stopsEl = ctx.container.querySelector<HTMLElement>('[data-stops]')!;
      const snippetEl = ctx.container.querySelector<HTMLElement>('[data-snippet]')!;
      let visible = false;

      const sync = () => {
        const st = ctx.getState();
        const cfg = {
          stiffness: Number(st.params.stiffness),
          damping: Number(st.params.damping),
          mass: 1,
        };
        const baked = bakeLinearSpring(cfg);
        stopsEl.textContent = `${baked.stopCount} linear() stops · ${baked.durationMs}ms`;
        snippetEl.textContent = generateSpringCssToken('toast', cfg);

        const dur = Math.round(baked.durationMs / st.timeScale);
        toastBox.style.transition = st.reducedMotion
          ? 'opacity 180ms ease'
          : `transform ${dur}ms ${baked.linearFunction}`;

        ctx.setMetric('Baked Duration', `${baked.durationMs}ms`);
        ctx.setMetric('CSS Stops', String(baked.stopCount));
      };

      const toggleToast = () => {
        visible = !visible;
        ctx.sound.playPop(visible ? 1.15 : 0.85);
        sync();
        if (ctx.getState().reducedMotion) {
          toastBox.style.transform = 'translateY(0)';
          toastBox.style.opacity = visible ? '1' : '0';
        } else {
          toastBox.style.opacity = '1';
          toastBox.style.transform = visible ? 'translateY(0px)' : 'translateY(110px)';
        }
      };

      btn.addEventListener('click', toggleToast);
      ctx.onAction('toast', toggleToast);
      ctx.onUpdate(sync);
      sync();
      toggleToast();
    },
  },

  // 23. Transforms in SVG (transform-box: fill-box)
  {
    id: 'svg-transforms-origin',
    number: 23,
    track: 'svg',
    title: 'SVG Transform Origin',
    subtitle: 'Fix the infamous SVG origin bug where `rotate()` orbits the top-left corner `(0, 0)` instead of spinning in place.',
    badge: 'GOTCHA',
    summary:
      'In HTML, `transform-origin: center` refers to the element’s own center. In SVG, `transform-origin` defaults to the entire SVG’s top-left `(0, 0)` viewBox corner—making shapes swing wildly out of frame!',
    whyItWorks:
      'Adding `transform-box: fill-box; transform-origin: center;` switches the coordinate reference from the SVG’s `view-box` to the shape’s (or `<g>` group’s) own bounding box.',
    keyTakeaways: [
      'Always pair `transform-box: fill-box;` with `transform-origin: center;` on animated SVG children.',
      'Wrap multi-shape icons in `<g>` and apply `transform-box: fill-box` to the group to rotate them together.',
      'Toggle Naive vs. Fixed below and watch the marigold origin crosshair!',
    ],
    realWorldExamples: [
      {
        product: 'Tinkersynth & Rive',
        where: 'Interactive SVG gears, dials & generative toys',
        detail:
          'Rotating individual cogs and levers inside a shared `<svg>` canvas depends on `transform-box: fill-box; transform-origin: center;` so parts spin on their own axles.',
        url: 'https://rive.app',
      },
      {
        product: 'Notion & Slack',
        where: 'Sidebar disclosure chevrons & rotating toggles',
        detail:
          'Nested `<path>` carets inside tree toggles rotate 90° smoothly in place by scoping their transform reference box to `fill-box`.',
        url: 'https://www.notion.so',
      },
      {
        product: 'GitHub Octicons',
        where: 'Spinning sync & settings indicators',
        detail:
          'Multi-element SVG spinners wrap child paths in a `<g>` with `transform-box: fill-box` so `rotate(360deg)` turns symmetrically instead of orbiting `(0, 0)`.',
        url: 'https://primer.style/octicons/',
      },
    ],
    tags: ['svg', 'transform-box', 'fill-box', 'transform-origin', 'gotcha'],
    hasNaiveMode: true,
    naiveLabel: 'Default (view-box 0,0!)',
    trickLabel: 'transform-box: fill-box ✓',
    controls: [
      { type: 'range', key: 'angle', label: 'Rotation Angle', min: -180, max: 180, step: 5, defaultValue: 45, unit: '°' },
      { type: 'range', key: 'scale', label: 'Scale', min: 0.5, max: 1.6, step: 0.05, defaultValue: 1.15, unit: '×' },
      { type: 'action', key: 'spin', label: '↻ Spin 360°' },
    ],
    code: {
      html: `<svg viewBox="0 0 220 160" width="240" height="175">
  <rect class="star" x="80" y="50" width="60" height="60" rx="14" fill="#FBBF24" stroke="#261605" stroke-width="3"/>
</svg>`,
      css: `svg { border-radius: 16px; border: 1px solid rgba(255,255,255,0.16); background: #1E1A30; }
.star {
  /* Without fill-box, this orbits the top-left (0,0) corner! */
  transform-box: fill-box;
  transform-origin: center;
  animation: spin 2.4s ease-in-out infinite alternate;
}
@keyframes spin {
  from { transform: rotate(-45deg) scale(0.9); }
  to   { transform: rotate(135deg) scale(1.2); }
}`,
      js: `console.log('Comment out transform-box: fill-box to witness the classic SVG origin bug!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4">
          <svg viewBox="0 0 280 200" class="w-72 h-52 rounded-2xl border border-white/15 bg-[#1E1A30]/85 shadow-[inset_0_2px_10px_rgba(0,0,0,0.35),0_10px_24px_rgba(0,0,0,0.3)] overflow-visible">
            <line x1="0" y1="100" x2="280" y2="100" stroke="rgba(250,247,240,0.08)" stroke-dasharray="4 4"/>
            <line x1="145" y1="0" x2="145" y2="200" stroke="rgba(250,247,240,0.08)" stroke-dasharray="4 4"/>
            <circle cx="145" cy="100" r="44" fill="none" stroke="rgba(192,132,252,0.18)" stroke-dasharray="4 4"/>
            <g data-shape>
              <rect x="115" y="70" width="60" height="60" rx="14" fill="#38BDF8" stroke="rgba(250,247,240,0.45)" stroke-width="2.5"
                    style="filter: drop-shadow(0 8px 16px rgba(56, 189, 248, 0.35));"/>
              <path d="M 145 81 L 163 115 L 127 115 Z" fill="#FB7185" stroke="#FAF7F0" stroke-width="2" stroke-linejoin="round"/>
            </g>
            <!-- Origin crosshair -->
            <g data-crosshair style="filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.65));">
              <circle r="11" fill="rgba(251,191,36,0.2)"/>
              <circle r="6" fill="#FBBF24" stroke="#261605" stroke-width="2"/>
              <line x1="-15" y1="0" x2="15" y2="0" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/>
              <line x1="0" y1="-15" x2="0" y2="15" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/>
            </g>
          </svg>
          <p class="font-mono text-xs text-[#FAF7F0]/80 m-0 text-center max-w-md px-3.5 py-2 rounded-xl border border-white/15 bg-[#1E1A30]/75" data-note></p>
        </div>
      `;
      const shape = ctx.container.querySelector<SVGGElement>('[data-shape]')!;
      const crosshair = ctx.container.querySelector<SVGGElement>('[data-crosshair]')!;
      const note = ctx.container.querySelector<HTMLElement>('[data-note]')!;

      const draw = () => {
        const st = ctx.getState();
        const angle = Number(st.params.angle);
        const scale = Number(st.params.scale);
        const naive = st.mode === 'naive';

        shape.style.transformBox = naive ? 'view-box' : 'fill-box';
        shape.style.transformOrigin = naive ? '0px 0px' : 'center';
        shape.style.transition = st.reducedMotion ? 'none' : `transform ${Math.round(280 / st.timeScale)}ms cubic-bezier(0.34,1.56,0.64,1)`;
        shape.style.transform = `rotate(${angle}deg) scale(${scale})`;

        crosshair.setAttribute('transform', naive ? 'translate(0, 0)' : 'translate(145, 100)');
        note.textContent = naive
          ? 'Marigold crosshair = (0, 0)! Without fill-box, the shape swings around the SVG corner!'
          : 'Marigold crosshair = shape center! transform-box: fill-box rotates cleanly in place.';
        ctx.setMetric('transform-box', naive ? 'view-box (buggy)' : 'fill-box');
        ctx.setMetric('Origin', naive ? '(0, 0)' : 'center of <g>');
      };

      ctx.onAction('spin', () => {
        ctx.sound.playWhoosh(1.25);
        const st = ctx.getState();
        if (st.reducedMotion) return;
        shape.animate(
          [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
          { duration: Math.round(900 / st.timeScale), easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
        );
      });
      ctx.onUpdate(draw);
      draw();
    },
  },

  // 24. SVG Masks Magic, Gotchas & Wide World Sampler
  {
    id: 'svg-masks-gotchas',
    number: 24,
    track: 'svg',
    title: 'SVG Masks & Filters',
    subtitle: 'Luminance masks (white reveals, black hides), Filling Heart, Popping Ring, `maskUnits` gotcha, and SVG filters.',
    badge: 'CORE',
    summary:
      'An SVG `<mask>` paints grayscale luminance over any shape: pure white shows 100%, black punches a transparent hole! This unlocks liquid-filling hearts, crisp hollow popping rings, and smooth mask-reveal self-drawing.',
    whyItWorks:
      'Avoid the 3 classic mask gotchas: (1) don’t transform the masked element itself—transform shapes *inside* the `<mask>` or wrap in a parent `<g>`, (2) strokes extend outside shapes, and (3) zero-height `<line>` elements have a 0-height bounding box unless you set `maskUnits="userSpaceOnUse"`.',
    keyTakeaways: [
      'Inside `<mask>`: `fill="white"` = visible, `fill="black"` = punched out (invisible).',
      'For Popping Circle Revisited: a white outer circle with a growing black inner circle creates a shrinking-stroke ring without animating `border-width`!',
      'Zero-height `<line>` disappears under default `objectBoundingBox` masks — use `maskUnits="userSpaceOnUse"`.',
    ],
    realWorldExamples: [
      {
        product: 'Josh W. Comeau',
        where: 'Interactive liquid-filling heart "Like" button',
        detail:
          'Slides a white rectangle upward inside an SVG `<mask>` on every click to fill a heart icon smoothly from bottom to top with zero edge bleed.',
        url: 'https://www.joshwcomeau.com',
      },
      {
        product: 'Apple Music & Spotify',
        where: 'Liquid waveform & synced progress reveals',
        detail:
          'Applies luminance masks over crisp vector waveforms and scrub bars so active color sweeps cleanly across intricate shapes at 60fps.',
        url: 'https://music.apple.com',
      },
      {
        product: 'X / Twitter Like Burst',
        where: 'Hollow popping circle ring animation',
        detail:
          'Punches a growing black inner circle out of an expanding white disc inside `<mask>`, thinning the ring smoothly on the compositor without animating `border-width`.',
        url: 'https://x.com',
      },
    ],
    tags: ['svg', 'mask', 'maskUnits', 'filter', 'textPath', 'gotcha'],
    controls: [
      {
        type: 'select',
        key: 'scene',
        label: 'SVG Magic Scene',
        defaultValue: 'heart',
        options: [
          { value: 'heart', label: 'Mask #1: Liquid Filling Heart' },
          { value: 'ring', label: 'Mask #2: Popping Circle Ring' },
          { value: 'lineGotcha', label: 'Gotcha: Horizontal Line maskUnits' },
          { value: 'curvedText', label: 'Wide World: Curved <textPath> + Glow' },
        ],
      },
      { type: 'range', key: 'progress', label: 'Fill / Reveal Progress', min: 0, max: 100, step: 1, defaultValue: 62, unit: '%' },
      { type: 'toggle', key: 'userSpace', label: 'Fix Line with userSpaceOnUse', defaultValue: true },
    ],
    code: {
      html: `<svg viewBox="0 0 120 120" width="170" height="170">
  <defs>
    <mask id="heart-fill">
      <!-- White reveals; slide the white rect up to fill the heart! -->
      <rect id="level" x="0" y="45" width="120" height="120" fill="white" />
    </mask>
  </defs>
  <!-- Outline behind -->
  <path d="M60 104 C20 78 10 50 18 32 C26 14 48 16 60 34 C72 16 94 14 102 32 C110 50 100 78 60 104 Z"
        fill="#282242" stroke="#FAF7F0" stroke-width="5"/>
  <!-- Masked liquid fill -->
  <path d="M60 104 C20 78 10 50 18 32 C26 14 48 16 60 34 C72 16 94 14 102 32 C110 50 100 78 60 104 Z"
        fill="#FB7185" mask="url(#heart-fill)"/>
</svg>`,
      css: `#level { transition: y 300ms ease-out; }`,
      js: `const rect = document.getElementById('level');
let y = 100;
setInterval(() => {
  y = y <= 10 ? 105 : y - 22;
  rect.setAttribute('y', y);
}, 550);`,
    },
    mountStage(ctx) {
      const uid = `msk-${Math.random().toString(36).slice(2, 7)}`;
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4 w-full">
          <div class="w-full max-w-sm rounded-2xl border border-white/15 bg-[#1E1A30]/75 px-4 py-2 shadow-[inset_0_2px_10px_rgba(0,0,0,0.3),0_12px_28px_rgba(0,0,0,0.3)] flex items-center justify-center">
            <svg viewBox="0 0 260 180" class="w-full h-52 overflow-visible" data-svg></svg>
          </div>
          <p class="font-mono text-xs text-[#FAF7F0]/80 m-0 text-center max-w-md px-3.5 py-2 rounded-xl border border-white/15 bg-[#1E1A30]/75" data-note></p>
        </div>
      `;
      const svg = ctx.container.querySelector<SVGSVGElement>('[data-svg]')!;
      const note = ctx.container.querySelector<HTMLElement>('[data-note]')!;

      const draw = () => {
        const st = ctx.getState();
        const scene = String(st.params.scene);
        const pct = Number(st.params.progress);
        const userSpace = Boolean(st.params.userSpace);

        if (scene === 'heart') {
          const fillY = 152 - (pct / 100) * 124;
          svg.innerHTML = `
            <defs>
              <mask id="${uid}-h">
                <rect x="0" y="${fillY.toFixed(1)}" width="260" height="180" fill="white"/>
              </mask>
              <linearGradient id="${uid}-heart-grad" gradientUnits="userSpaceOnUse" x1="60" y1="14" x2="60" y2="118">
                <stop offset="0%" stop-color="#FB7185"/>
                <stop offset="100%" stop-color="#F43F5E"/>
              </linearGradient>
              <filter id="${uid}-heart-glow" x="-25%" y="-25%" width="150%" height="150%">
                <feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#F43F5E" flood-opacity="0.38"/>
              </filter>
            </defs>
            <g transform="translate(70, 26)" filter="url(#${uid}-heart-glow)">
              <path d="M60 116 C14 86 2 52 12 30 C22 8 46 10 60 32 C74 10 98 8 108 30 C118 52 106 86 60 116 Z"
                    fill="#282242" stroke="#FAF7F0" stroke-width="4.5" stroke-linejoin="round"/>
              <path d="M60 116 C14 86 2 52 12 30 C22 8 46 10 60 32 C74 10 98 8 108 30 C118 52 106 86 60 116 Z"
                    fill="url(#${uid}-heart-grad)" mask="url(#${uid}-h)"/>
              <path d="M 24 38 C 28 24 40 22 47 28" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="3.5" stroke-linecap="round"/>
            </g>
          `;
          note.textContent = 'White <rect> inside <mask> rises upward — filling the heart with crisp zero-overflow edges!';
          ctx.setMetric('Mask Y', `${Math.round(fillY)}px`);
        } else if (scene === 'ring') {
          const outerR = 16 + (pct / 100) * 62;
          const innerR = Math.max(0, (pct / 100) * 76 - 2);
          svg.innerHTML = `
            <defs>
              <mask id="${uid}-r">
                <rect x="0" y="0" width="260" height="180" fill="white"/>
                <circle cx="130" cy="90" r="${innerR.toFixed(1)}" fill="black"/>
              </mask>
              <radialGradient id="${uid}-ring-grad" cx="40%" cy="35%" r="70%">
                <stop offset="0%" stop-color="#FDE68A"/>
                <stop offset="60%" stop-color="#FBBF24"/>
                <stop offset="100%" stop-color="#FB923C"/>
              </radialGradient>
            </defs>
            <circle cx="130" cy="90" r="78" fill="none" stroke="rgba(250,247,240,0.12)" stroke-dasharray="4 5"/>
            <circle cx="130" cy="90" r="${outerR.toFixed(1)}" fill="url(#${uid}-ring-grad)" mask="url(#${uid}-r)"
                    style="filter: drop-shadow(0 0 12px rgba(251, 191, 36, 0.45));"/>
          `;
          note.textContent = 'Popping Circle Revisited: a black circle punches a growing hole through a marigold disc!';
          ctx.setMetric('Outer / Hole R', `${Math.round(outerR)} / ${Math.round(innerR)}`);
        } else if (scene === 'lineGotcha') {
          const revealW = (pct / 100) * 220;
          svg.innerHTML = `
            <defs>
              <mask id="${uid}-l" maskUnits="${userSpace ? 'userSpaceOnUse' : 'objectBoundingBox'}">
                <rect x="20" y="0" width="${revealW.toFixed(1)}" height="180" fill="white"/>
              </mask>
              <linearGradient id="${uid}-line-grad" gradientUnits="userSpaceOnUse" x1="20" y1="90" x2="240" y2="90">
                <stop offset="0%" stop-color="#34D399"/>
                <stop offset="100%" stop-color="#38BDF8"/>
              </linearGradient>
            </defs>
            <line x1="20" y1="90" x2="240" y2="90" stroke="rgba(250,247,240,0.16)" stroke-width="14" stroke-linecap="round"/>
            <line x1="20" y1="90" x2="240" y2="90" stroke="url(#${uid}-line-grad)" stroke-width="14" stroke-linecap="round" mask="url(#${uid}-l)"
                  style="filter: drop-shadow(0 0 8px rgba(52, 211, 153, 0.45));"/>
          `;
          note.textContent = userSpace
            ? 'Fixed! maskUnits="userSpaceOnUse" rescues horizontal <line> elements whose bounding box height is 0.'
            : 'GOTCHA! A horizontal <line> has height 0, so default objectBoundingBox mask hides it completely!';
          ctx.setMetric('maskUnits', userSpace ? 'userSpaceOnUse ✓' : 'objectBoundingBox (0px bug!)');
        } else {
          const offset = `${Math.round(pct * 0.45)}%`;
          svg.innerHTML = `
            <defs>
              <path id="${uid}-curve" d="M 22 125 Q 130 25 238 125"/>
              <filter id="${uid}-glow">
                <feGaussianBlur stdDeviation="3.5" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <linearGradient id="${uid}-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#FBBF24"/>
                <stop offset="40%" stop-color="#FB7185"/>
                <stop offset="72%" stop-color="#C084FC"/>
                <stop offset="100%" stop-color="#38BDF8"/>
              </linearGradient>
            </defs>
            <path d="M 22 125 Q 130 25 238 125" fill="none" stroke="rgba(192,132,252,0.28)" stroke-dasharray="5 5"/>
            <text font-size="24" font-weight="800" fill="url(#${uid}-grad)" filter="url(#${uid}-glow)">
              <textPath href="#${uid}-curve" startOffset="${offset}">SVG MAGIC!</textPath>
            </text>
          `;
          note.textContent = 'Wide World of SVG: <textPath> + <linearGradient> + <filter> Gaussian glow combined!';
          ctx.setMetric('startOffset', offset);
        }
      };

      ctx.onUpdate(draw);
      draw();
    },
  },
];
