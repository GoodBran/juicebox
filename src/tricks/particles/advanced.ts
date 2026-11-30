import type { TrickDefinition } from '../../core/types';
import {
  clamp,
  clampedNormalize,
  convertPolarToCartesian,
  normalize,
  random,
  range,
  sample,
} from '../../core/math';

export const particleAdvancedTricks: TrickDefinition[] = [
  // 07. Polar Coordinates & Trigonometry
  {
    id: 'polar-coordinates',
    number: 7,
    track: 'particles',
    title: 'Polar Coordinates',
    subtitle: 'Emit particles in natural circles and cones using `(angle, distance) → (cos θ · r, sin θ · r)`.',
    badge: 'CORE',
    summary:
      'Random X and Y values scatter particles into an unnatural square box. Picking a polar angle & radius and converting via `cos`/`sin` creates crisp radial explosions, magic wands, and rocket exhausts.',
    whyItWorks:
      'Convert degrees to radians (`deg * Math.PI / 180`), then `x = Math.cos(rad) * distance` and `y = Math.sin(rad) * distance`. Limiting the angle range turns an explosion into a directional jet or wand trail.',
    keyTakeaways: [
      'Cartesian random `(x, y)` clusters into square corners; Polar `(angle, distance)` bursts radially.',
      'Clamp the angle window (e.g. `-110° to -70°`) for fountains, wands, and rocket thrusters.',
      'Compare Naive Cartesian vs. Polar Burst directly on the stage!',
    ],
    tags: ['polar', 'trigonometry', 'sin', 'cos', 'particles', 'magic-wand'],
    hasNaiveMode: true,
    naiveLabel: 'Cartesian Square',
    trickLabel: 'Polar Circle ✓',
    controls: [
      { type: 'range', key: 'count', label: 'Particles', min: 10, max: 48, step: 2, defaultValue: 24 },
      { type: 'range', key: 'radius', label: 'Max Distance', min: 50, max: 145, step: 5, defaultValue: 110, unit: 'px' },
      { type: 'range', key: 'spread', label: 'Angle Cone', min: 30, max: 360, step: 15, defaultValue: 360, unit: '°' },
      { type: 'action', key: 'fire', label: '★ Fire Burst' },
    ],
    code: {
      html: `<button id="burst">✨ Polar Burst</button>`,
      css: `#burst { position: relative; overflow: visible; }
.spark {
  position: absolute; top: 50%; left: 50%;
  width: 10px; height: 10px; border-radius: 50%;
  background: #00E5FF; border: 2px solid #111;
  pointer-events: none;
  animation: fly 750ms cubic-bezier(0.16, 1, 0.3, 1) forwards, fade 750ms ease-in forwards;
}
@keyframes fly {
  from { transform: translate(-50%, -50%) translate(0, 0); }
  to   { transform: translate(-50%, -50%) translate(var(--x), var(--y)); }
}
@keyframes fade { to { opacity: 0; } }`,
      js: `const btn = document.getElementById('burst');
btn.addEventListener('click', () => {
  range(22).forEach(() => {
    const p = document.createElement('span');
    p.className = 'spark';
    const angle = random(0, 360);
    const distance = random(45, 110);
    const { x, y } = convertPolarToCartesian(angle, distance);
    p.style.setProperty('--x', x.toFixed(1) + 'px');
    p.style.setProperty('--y', y.toFixed(1) + 'px');
    btn.appendChild(p);
    p.addEventListener('animationend', () => p.remove(), { once: true });
  });
});`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="relative w-full h-72 flex items-center justify-center" data-arena>
          <svg viewBox="-160 -160 320 320" class="absolute inset-0 m-auto w-72 h-72 pointer-events-none opacity-45">
            <circle cx="0" cy="0" r="110" fill="none" stroke="#00E5FF" stroke-width="1.5" stroke-dasharray="5 5" data-guide-circle/>
            <rect x="-110" y="-110" width="220" height="220" fill="none" stroke="#FF6B2B" stroke-width="1.5" stroke-dasharray="5 5" data-guide-rect/>
            <line x1="-140" y1="0" x2="140" y2="0" stroke="rgba(255,255,255,0.2)"/>
            <line x1="0" y1="-140" x2="0" y2="140" stroke="rgba(255,255,255,0.2)"/>
          </svg>
          <button type="button" class="nb-btn nb-btn-pink relative z-10" data-fire>★ Click or Hover-Drag</button>
        </div>
      `;
      const arena = ctx.container.querySelector<HTMLElement>('[data-arena]')!;
      const btn = ctx.container.querySelector<HTMLButtonElement>('[data-fire]')!;
      const guideCircle = ctx.container.querySelector<SVGCircleElement>('[data-guide-circle]')!;
      const guideRect = ctx.container.querySelector<SVGRectElement>('[data-guide-rect]')!;

      const syncGuides = () => {
        const st = ctx.getState();
        const r = Number(st.params.radius);
        guideCircle.setAttribute('r', String(r));
        guideRect.setAttribute('x', String(-r));
        guideRect.setAttribute('y', String(-r));
        guideRect.setAttribute('width', String(r * 2));
        guideRect.setAttribute('height', String(r * 2));
        guideCircle.style.opacity = st.mode === 'trick' ? '1' : '0.15';
        guideRect.style.opacity = st.mode === 'naive' ? '1' : '0.15';
        ctx.setMetric('Coordinate Space', st.mode === 'trick' ? 'Polar (θ, r)' : 'Cartesian (x, y)');
        ctx.setMetric('Cone', `${st.params.spread}°`);
      };

      const fire = () => {
        const st = ctx.getState();
        const count = Number(st.params.count);
        const radius = Number(st.params.radius);
        const spread = Number(st.params.spread);
        const dur = Math.round(900 / st.timeScale);
        const palette = ['#FFE500', '#00E5FF', '#FF3D8B', '#00E676'];
        ctx.sound.playBurst(0.95);

        range(count).forEach(() => {
          const dot = document.createElement('span');
          let x: number;
          let y: number;
          if (st.mode === 'naive') {
            x = random(-radius, radius);
            y = random(-radius, radius);
          } else {
            const startAngle = -90 - spread / 2;
            const angle = random(startAngle, startAngle + spread);
            const dist = random(radius * 0.45, radius);
            ({ x, y } = convertPolarToCartesian(angle, dist));
          }
          dot.style.cssText = `
            position: absolute; left: 50%; top: 50%;
            width: 11px; height: 11px; border-radius: 50%;
            border: 2px solid #111; background: ${sample(palette)};
            pointer-events: none; z-index: 20;
          `;
          arena.appendChild(dot);

          if (st.reducedMotion) {
            dot.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
            const t = window.setTimeout(() => dot.remove(), 450);
            ctx.onCleanup(() => window.clearTimeout(t));
          } else {
            const anim = dot.animate(
              [
                { transform: 'translate(-50%, -50%) translate(0px, 0px) scale(0.4)', opacity: 1 },
                { transform: `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(1)`, opacity: 0 },
              ],
              { duration: dur, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' },
            );
            anim.onfinish = () => dot.remove();
          }
        });
      };

      btn.addEventListener('click', fire);
      ctx.onAction('fire', fire);
      ctx.onUpdate(syncGuides);
      syncGuides();
    },
  },

  // 08. Even Particle Distribution & normalize()
  {
    id: 'distribution-normalize',
    number: 8,
    track: 'particles',
    title: 'Even Spread & normalize()',
    subtitle: 'Eliminate random particle clumping with normalized angle buckets plus controlled jitter.',
    badge: 'CORE',
    summary:
      'Pure randomness clumps—leaving awkward bald spots in particle bursts. Mapping each particle’s `index` from `[0, count]` to `[0°, 360°]` via `normalize()` and adding small jitter gives organic yet balanced coverage every single click.',
    whyItWorks:
      '`normalize(val, minA, maxA, minB, maxB)` is the Swiss Army knife of creative coding: it maps particle indices to angles, scroll positions to percentages, and slider values to scales cleanly.',
    keyTakeaways: [
      '`angle = normalize(index, 0, count, 0, 360) + random(-jitter, jitter)`.',
      'Wrap with `clampedNormalize()` whenever input values might overshoot the expected range.',
      'Toggle Pure Random vs. Normalized Buckets to see clumping vanish instantly.',
    ],
    tags: ['normalize', 'lerp', 'distribution', 'jitter', 'math'],
    hasNaiveMode: true,
    naiveLabel: 'Pure Random (Clumps)',
    trickLabel: 'Bucketed + Jitter ✓',
    supportsSlowMo: false,
    controls: [
      { type: 'range', key: 'count', label: 'Particle Count', min: 6, max: 30, step: 1, defaultValue: 14 },
      { type: 'range', key: 'jitter', label: 'Angle Jitter', min: 0, max: 25, step: 1, defaultValue: 8, unit: '°' },
      { type: 'range', key: 'sliderDemo', label: 'normalize() Test Input', min: -20, max: 120, step: 5, defaultValue: 50 },
      { type: 'action', key: 'reroll', label: 'Re-Roll Distribution' },
    ],
    code: {
      html: `<svg id="ring" viewBox="-120 -120 240 240" width="220" height="220"></svg>
<button id="roll" style="margin-top:12px">Re-Roll Even Spread</button>`,
      css: `svg { border: 3px solid #111; background: #151929; box-shadow: 4px 4px 0 #111; }`,
      js: `const svg = document.getElementById('ring');
const NS = 'http://www.w3.org/2000/svg';

function renderDots() {
  svg.innerHTML = '';
  const count = 14;
  range(count).forEach((index) => {
    const baseAngle = normalize(index, 0, count, 0, 360);
    const angle = baseAngle + random(-8, 8);
    const { x, y } = convertPolarToCartesian(angle, 82);
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x.toFixed(1));
    c.setAttribute('cy', y.toFixed(1));
    c.setAttribute('r', '8');
    c.setAttribute('fill', '#FFE500');
    c.setAttribute('stroke', '#111');
    c.setAttribute('stroke-width', '2');
    svg.appendChild(c);
  });
}
document.getElementById('roll').addEventListener('click', renderDots);
renderDots();`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col sm:flex-row items-center gap-6 w-full justify-center">
          <svg viewBox="-130 -130 260 260" class="w-56 h-56 border-2 border-white/30 bg-black/40" data-svg></svg>
          <div class="flex flex-col gap-3 max-w-xs w-full font-mono text-xs">
            <div class="p-3 border-2 border-white/30 bg-black/35">
              <div class="text-white/60 mb-1">normalize(input, 0, 100, 0, 1)</div>
              <div class="text-lg font-bold text-[#00E5FF]" data-norm-raw></div>
            </div>
            <div class="p-3 border-2 border-white/30 bg-black/35">
              <div class="text-white/60 mb-1">clampedNormalize(input, 0, 100, 0, 1)</div>
              <div class="text-lg font-bold text-[#00E676]" data-norm-clamped></div>
            </div>
            <div class="h-4 border-2 border-white/40 bg-black/50 overflow-hidden">
              <div class="h-full transition-all duration-75" style="background:#FFE500;" data-bar></div>
            </div>
          </div>
        </div>
      `;
      const svg = ctx.container.querySelector<SVGSVGElement>('[data-svg]')!;
      const normRaw = ctx.container.querySelector<HTMLElement>('[data-norm-raw]')!;
      const normClamped = ctx.container.querySelector<HTMLElement>('[data-norm-clamped]')!;
      const bar = ctx.container.querySelector<HTMLElement>('[data-bar]')!;
      const NS = 'http://www.w3.org/2000/svg';

      const draw = () => {
        const st = ctx.getState();
        const count = Number(st.params.count);
        const jitter = Number(st.params.jitter);
        const sliderVal = Number(st.params.sliderDemo);

        svg.innerHTML = '';
        const ring = document.createElementNS(NS, 'circle');
        ring.setAttribute('r', '88');
        ring.setAttribute('fill', 'none');
        ring.setAttribute('stroke', 'rgba(255,255,255,0.2)');
        ring.setAttribute('stroke-dasharray', '4 4');
        svg.appendChild(ring);

        const angles: number[] = [];
        range(count).forEach((i) => {
          const angle =
            st.mode === 'naive'
              ? random(0, 360)
              : normalize(i, 0, count, 0, 360) + random(-jitter, jitter);
          angles.push(((angle % 360) + 360) % 360);
          const { x, y } = convertPolarToCartesian(angle, 88);
          const line = document.createElementNS(NS, 'line');
          line.setAttribute('x1', '0');
          line.setAttribute('y1', '0');
          line.setAttribute('x2', x.toFixed(1));
          line.setAttribute('y2', y.toFixed(1));
          line.setAttribute('stroke', 'rgba(255,255,255,0.2)');
          svg.appendChild(line);

          const c = document.createElementNS(NS, 'circle');
          c.setAttribute('cx', x.toFixed(1));
          c.setAttribute('cy', y.toFixed(1));
          c.setAttribute('r', '9');
          c.setAttribute('fill', st.mode === 'naive' ? '#FF6B2B' : '#00E676');
          c.setAttribute('stroke', '#111');
          c.setAttribute('stroke-width', '2');
          svg.appendChild(c);
        });

        angles.sort((a, b) => a - b);
        let maxGap = 0;
        for (let i = 0; i < angles.length; i++) {
          const next = i === angles.length - 1 ? angles[0] + 360 : angles[i + 1];
          maxGap = Math.max(maxGap, next - angles[i]);
        }

        const raw = normalize(sliderVal, 0, 100, 0, 1);
        const clamped = clampedNormalize(sliderVal, 0, 100, 0, 1);
        normRaw.textContent = raw.toFixed(2);
        normClamped.textContent = clamped.toFixed(2);
        bar.style.width = `${clamp(clamped, 0, 1) * 100}%`;

        ctx.setMetric('Largest Bald Gap', `${Math.round(maxGap)}°`);
        ctx.setMetric('Ideal Gap', `${Math.round(360 / count)}°`);
      };

      ctx.onAction('reroll', () => {
        ctx.sound.playPop();
        draw();
      });
      ctx.onUpdate(draw);
      draw();
    },
  },

  // 09. Motion Accessibility (prefers-reduced-motion)
  {
    id: 'motion-accessibility',
    number: 9,
    track: 'particles',
    title: 'Motion Accessibility',
    subtitle: 'Default to motion-free states and opt in cleanly with `prefers-reduced-motion: no-preference`.',
    badge: 'CORE',
    summary:
      'Vestibular-sensitive users can experience nausea from flying particles, parallax, or spinning icons. Instead of stripping animations after the fact, default to a crisp non-motion feedback (color/glow/opacity) and progressively enhance with motion.',
    whyItWorks:
      'Using `@media (prefers-reduced-motion: no-preference)` in CSS and `window.matchMedia("(prefers-reduced-motion: reduce)")` in JS ensures motion is opt-in—and non-vestibular color/opacity cues still feel responsive.',
    keyTakeaways: [
      'Prefer `@media (prefers-reduced-motion: no-preference)` over globally forcing `animation-duration: 0.01ms`.',
      'Replace flying particles with a gentle glow pulse or crisp color transition when reduced motion is active.',
      'Click the "Reduced Motion: ON/OFF" button in the stage toolbar above to feel both paths live!',
    ],
    tags: ['accessibility', 'prefers-reduced-motion', 'a11y', 'media-query'],
    controls: [
      { type: 'action', key: 'trigger', label: 'Trigger Accessible Action' },
    ],
    code: {
      html: `<button class="shimmer-btn" id="btn">✨ Accessible Shimmer</button>`,
      css: `.shimmer-btn {
  position: relative;
  overflow: hidden;
  transition: background-color 180ms ease;
}
.shimmer-btn:hover { background: #00E5FF; }

/* Default: crisp static color change. Opt-in to spatial shimmer only when motion is allowed: */
@media (prefers-reduced-motion: no-preference) {
  .shimmer-btn::after {
    content: "";
    position: absolute; inset: 0;
    background: linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.65) 50%, transparent 70%);
    transform: translateX(-100%);
  }
  .shimmer-btn.go::after {
    animation: sweep 650ms ease-out;
  }
}
@keyframes sweep {
  to { transform: translateX(100%); }
}`,
      js: `const btn = document.getElementById('btn');
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
console.log('prefers-reduced-motion:', prefersReduced);

btn.addEventListener('click', () => {
  if (prefersReduced) {
    btn.style.background = '#00E676';
    setTimeout(() => (btn.style.background = ''), 350);
    return;
  }
  btn.classList.remove('go');
  void btn.offsetWidth;
  btn.classList.add('go');
});`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-5 relative">
          <button type="button" class="nb-btn nb-btn-yellow text-lg px-7 py-3 relative overflow-hidden" data-btn>
            <span class="relative z-10" data-label>★ Trigger Feedback</span>
          </button>
          <div class="font-mono text-xs px-3 py-2 border-2 border-white/30 bg-black/40 text-center max-w-md" data-status></div>
        </div>
      `;
      const btn = ctx.container.querySelector<HTMLButtonElement>('[data-btn]')!;
      const status = ctx.container.querySelector<HTMLElement>('[data-status]')!;

      const sync = () => {
        const rm = ctx.getState().reducedMotion;
        status.textContent = rm
          ? 'REDUCED MOTION ACTIVE: Spatial burst skipped → crisp instant color & confirmation pulse instead.'
          : 'FULL MOTION ALLOWED: Shimmer sweep + radial burst enabled. Toggle "Reduced Motion" in the toolbar above to compare!';
        ctx.setMetric('Motion Mode', rm ? 'Reduced (Color/Opacity Only)' : 'Full Spatial Motion');
      };

      const fire = () => {
        const st = ctx.getState();
        ctx.sound.playPop();
        if (st.reducedMotion) {
          btn.animate([{ backgroundColor: '#00E676' }, { backgroundColor: '#FFE500' }], {
            duration: 420,
            easing: 'ease-out',
          });
          return;
        }
        const dur = Math.round(700 / st.timeScale);
        range(12).forEach((i) => {
          const p = document.createElement('span');
          const { x, y } = convertPolarToCartesian(normalize(i, 0, 12, 0, 360), 90);
          p.style.cssText = `
            position: absolute; left: 50%; top: 50%; width: 10px; height: 10px;
            border-radius: 50%; border: 2px solid #111; background: #00E5FF; pointer-events: none;
          `;
          ctx.container.appendChild(p);
          const a = p.animate(
            [
              { transform: 'translate(-50%,-50%) scale(0.4)', opacity: 1 },
              { transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(1)`, opacity: 0 },
            ],
            { duration: dur, easing: 'cubic-bezier(0.16,1,0.3,1)' },
          );
          a.onfinish = () => p.remove();
        });
      };

      btn.addEventListener('click', fire);
      ctx.onAction('trigger', fire);
      ctx.onUpdate(sync);
      sync();
    },
  },

  // 10. Juice, Dynamics & Accessories
  {
    id: 'juice-accessories',
    number: 10,
    track: 'particles',
    title: 'Juice & Accessories',
    subtitle: 'Layer a popping ring, swelling heart, and staggered micro-timings to make simple effects feel magical.',
    badge: 'CRAFT',
    summary:
      'Particles alone feel detached from the button. Adding "accessories"—a crisp expanding ring (`popping circle`), an elastic heart anticipation-and-swell, and randomized particle sizes/delays—transforms a flat click into game-grade juice.',
    whyItWorks:
      'Combining 3–4 tiny, complementary micro-animations with slight timing offsets tricks the brain into reading one unified physical explosion.',
    keyTakeaways: [
      'Accessory #1: Expanding popping circle that thins its stroke as it scales outward.',
      'Accessory #2: Heart briefly squashes (`0.75`) before swelling (`1.32`) and settling.',
      'Toggle each layer off and on to feel how much each detail contributes.',
    ],
    tags: ['juice', 'accessories', 'popping-circle', 'like-button', 'dynamics'],
    controls: [
      { type: 'toggle', key: 'particles', label: 'Layer 1: Particles', defaultValue: true },
      { type: 'toggle', key: 'ring', label: 'Layer 2: Popping Circle', defaultValue: true },
      { type: 'toggle', key: 'heartSwell', label: 'Layer 3: Swelling Heart', defaultValue: true },
      { type: 'toggle', key: 'variance', label: 'Layer 4: Size & Timing Variance', defaultValue: true },
      { type: 'action', key: 'like', label: '♥ Trigger Like' },
    ],
    code: {
      html: `<button class="like-btn" id="like" aria-label="Like">
  <span class="heart">♥</span>
</button>`,
      css: `.like-btn {
  position: relative; width: 76px; height: 76px; border-radius: 50%;
  background: #FFFDF5; font-size: 34px; color: #FF3D8B;
  display: grid; place-items: center; overflow: visible;
}
.ring {
  position: absolute; inset: 0; border-radius: 50%;
  border: 8px solid #FF3D8B; pointer-events: none;
  animation: popRing 480ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.swell { animation: heartSwell 520ms cubic-bezier(0.34, 1.56, 0.64, 1); }
@keyframes popRing {
  0% { transform: scale(0.3); opacity: 1; border-width: 10px; }
  100% { transform: scale(2.1); opacity: 0; border-width: 1px; }
}
@keyframes heartSwell {
  0% { transform: scale(1); }
  25% { transform: scale(0.72); }
  60% { transform: scale(1.3); }
  100% { transform: scale(1); }
}`,
      js: `const btn = document.getElementById('like');
const heart = btn.querySelector('.heart');
btn.addEventListener('click', () => {
  heart.classList.remove('swell');
  void heart.offsetWidth;
  heart.classList.add('swell');

  const ring = document.createElement('span');
  ring.className = 'ring';
  btn.appendChild(ring);
  ring.addEventListener('animationend', () => ring.remove(), { once: true });
});`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="relative flex flex-col items-center gap-6">
          <button type="button" class="relative w-24 h-24 rounded-full border-3 border-white bg-[#1E233A] flex items-center justify-center cursor-pointer overflow-visible"
                  style="box-shadow: 6px 6px 0 #000;" data-like-btn aria-label="Trigger juicy like button">
            <svg viewBox="0 0 24 24" class="w-12 h-12" data-heart>
              <path d="M12 21s-7.5-4.8-9.5-9.2C.9 8.2 3.2 4.5 6.8 4.5c2 0 3.7 1.1 5.2 2.8 1.5-1.7 3.2-2.8 5.2-2.8 3.6 0 5.9 3.7 4.3 7.3C19.5 16.2 12 21 12 21Z"
                    fill="#FF3D8B" stroke="#111" stroke-width="1.5"/>
            </svg>
          </button>
          <span class="font-mono text-xs text-white/75">Toggle individual juice layers on the right & click the heart!</span>
        </div>
      `;
      const btn = ctx.container.querySelector<HTMLButtonElement>('[data-like-btn]')!;
      const heart = ctx.container.querySelector<SVGSVGElement>('[data-heart]')!;

      const syncMetrics = () => {
        const p = ctx.getState().params;
        const activeCount = [p.particles, p.ring, p.heartSwell, p.variance].filter(Boolean).length;
        ctx.setMetric('Active Juice Layers', `${activeCount} / 4`);
      };

      const fire = () => {
        const st = ctx.getState();
        const scale = st.timeScale;
        ctx.sound.playBurst(1.0);

        if (st.reducedMotion) {
          heart.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 250 });
          return;
        }

        if (st.params.heartSwell) {
          heart.animate(
            [
              { transform: 'scale(1)' },
              { transform: 'scale(0.72)', offset: 0.25 },
              { transform: 'scale(1.34)', offset: 0.6 },
              { transform: 'scale(0.95)', offset: 0.82 },
              { transform: 'scale(1)' },
            ],
            { duration: Math.round(540 / scale), easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
          );
        }

        if (st.params.ring) {
          const ring = document.createElement('span');
          ring.style.cssText = `
            position: absolute; inset: 0; border-radius: 50%;
            border: 8px solid #FFE500; pointer-events: none;
          `;
          btn.appendChild(ring);
          const a = ring.animate(
            [
              { transform: 'scale(0.25)', opacity: 1, borderWidth: '10px' },
              { transform: 'scale(2.15)', opacity: 0, borderWidth: '1px' },
            ],
            { duration: Math.round(520 / scale), easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
          );
          a.onfinish = () => ring.remove();
        }

        if (st.params.particles) {
          const n = 16;
          const colors = ['#FFE500', '#00E5FF', '#FF3D8B', '#00E676'];
          range(n).forEach((i) => {
            const variance = Boolean(st.params.variance);
            const angle = normalize(i, 0, n, 0, 360) + (variance ? random(-10, 10) : 0);
            const dist = variance ? random(68, 125) : 95;
            const size = variance ? random(7, 15) : 10;
            const delay = variance ? random(0, 80) / scale : 0;
            const dur = (variance ? random(560, 880) : 700) / scale;
            const { x, y } = convertPolarToCartesian(angle, dist);

            const dot = document.createElement('span');
            dot.style.cssText = `
              position: absolute; left: 50%; top: 50%;
              width: ${size}px; height: ${size}px; border-radius: 50%;
              background: ${colors[i % colors.length]}; border: 2px solid #111;
              pointer-events: none;
            `;
            btn.appendChild(dot);
            const a = dot.animate(
              [
                { transform: 'translate(-50%,-50%) scale(0.3)', opacity: 1 },
                { transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(1)`, opacity: 1, offset: 0.65 },
                { transform: `translate(-50%,-50%) translate(${x * 1.12}px,${y * 1.12}px) scale(0.2)`, opacity: 0 },
              ],
              { duration: dur, delay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' },
            );
            a.onfinish = () => dot.remove();
          });
        }
      };

      btn.addEventListener('click', fire);
      ctx.onAction('like', fire);
      ctx.onUpdate(syncMetrics);
      syncMetrics();
    },
  },

  // 11. Color Shifting with CSS Filters & HSL
  {
    id: 'color-shifting',
    number: 11,
    track: 'particles',
    title: 'Color Shifting & HSL',
    subtitle: 'Animate vibrant particle colors with `filter: hue-rotate()` and curated HSL instead of muddy random RGB.',
    badge: 'QUICK WIN',
    summary:
      'Picking random `rgb(r, g, b)` produces muddy browns and grays. Curated HSL hues—supercharged with `filter: hue-rotate()` mid-flight—make particles shimmer across rainbow hues as they fade.',
    whyItWorks:
      'CSS `filter: hue-rotate()` shifts every color along the perceptual wheel smoothly during `@keyframes`, while keeping saturation and brightness high and intentional.',
    keyTakeaways: [
      'Avoid unconstrained `rgb(random, random, random)`—it creates muddy mid-tones.',
      'Fix high saturation/lightness in `hsl(hue 95% 60%)` or pick from a curated 4-color palette.',
      'Animate `filter: hue-rotate(var(--hue-shift))` during flight for living, iridescent sparks.',
    ],
    tags: ['color', 'hsl', 'hue-rotate', 'css-filter', 'particles'],
    hasNaiveMode: true,
    naiveLabel: 'Muddy Random RGB',
    trickLabel: 'HSL + Hue-Rotate ✓',
    controls: [
      { type: 'range', key: 'hueStart', label: 'Base Hue', min: 0, max: 360, step: 10, defaultValue: 330, unit: '°' },
      { type: 'range', key: 'hueShift', label: 'In-Flight Hue Shift', min: 0, max: 360, step: 15, defaultValue: 140, unit: '°' },
      { type: 'range', key: 'count', label: 'Spark Count', min: 10, max: 36, step: 2, defaultValue: 20 },
      { type: 'action', key: 'burst', label: '✦ Launch Color Burst' },
    ],
    code: {
      html: `<button id="btn">✦ Hue-Shift Sparks</button>`,
      css: `#btn { position: relative; overflow: visible; }
.spark {
  position: absolute; left: 50%; top: 50%;
  width: 14px; height: 14px; border-radius: 50%;
  border: 2px solid #111;
  background: hsl(330deg 95% 60%);
  pointer-events: none;
  animation: shiftFly 950ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes shiftFly {
  from {
    transform: translate(-50%, -50%) scale(0.5);
    filter: hue-rotate(0deg) brightness(1.1);
    opacity: 1;
  }
  to {
    transform: translate(-50%, -50%) translate(var(--x), var(--y)) scale(1.1);
    filter: hue-rotate(150deg) brightness(1.25);
    opacity: 0;
  }
}`,
      js: `const btn = document.getElementById('btn');
btn.addEventListener('click', () => {
  range(18).forEach((i) => {
    const p = document.createElement('span');
    p.className = 'spark';
    const { x, y } = convertPolarToCartesian(normalize(i, 0, 18, 0, 360), random(65, 115));
    p.style.setProperty('--x', x + 'px');
    p.style.setProperty('--y', y + 'px');
    btn.appendChild(p);
    p.addEventListener('animationend', () => p.remove(), { once: true });
  });
});`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="relative flex flex-col items-center gap-5">
          <button type="button" class="nb-btn nb-btn-pink text-lg px-6 py-3 relative z-10" data-fire>
            ✦ Burst Colors
          </button>
          <div class="flex gap-2" data-swatches></div>
        </div>
      `;
      const btn = ctx.container.querySelector<HTMLButtonElement>('[data-fire]')!;
      const swatches = ctx.container.querySelector<HTMLElement>('[data-swatches]')!;

      const syncSwatches = () => {
        const st = ctx.getState();
        const base = Number(st.params.hueStart);
        const shift = Number(st.params.hueShift);
        swatches.innerHTML = '';
        range(5).forEach((i) => {
          const s = document.createElement('span');
          const bg =
            st.mode === 'naive'
              ? `rgb(${Math.round(random(30, 210))}, ${Math.round(random(30, 210))}, ${Math.round(random(30, 210))})`
              : `hsl(${(base + (shift * i) / 4) % 360}deg 95% 60%)`;
          s.style.cssText = `width:26px;height:26px;border:2px solid #fff;background:${bg};display:inline-block;`;
          swatches.appendChild(s);
        });
        ctx.setMetric('Color Strategy', st.mode === 'naive' ? 'Random RGB (muddy)' : `HSL + hue-rotate(${shift}deg)`);
      };

      const fire = () => {
        const st = ctx.getState();
        const count = Number(st.params.count);
        const base = Number(st.params.hueStart);
        const shift = Number(st.params.hueShift);
        const dur = Math.round(950 / st.timeScale);
        ctx.sound.playBurst(1.05);

        range(count).forEach((i) => {
          const p = document.createElement('span');
          const angle = normalize(i, 0, count, 0, 360) + random(-8, 8);
          const { x, y } = convertPolarToCartesian(angle, random(60, 125));
          const bg =
            st.mode === 'naive'
              ? `rgb(${Math.round(random(0, 255))}, ${Math.round(random(0, 255))}, ${Math.round(random(0, 255))})`
              : `hsl(${(base + random(-22, 22) + 360) % 360}deg 95% 60%)`;

          p.style.cssText = `
            position: absolute; left: 50%; top: 50%;
            width: 14px; height: 14px; border-radius: 50%;
            border: 2px solid #111; background: ${bg}; pointer-events: none; z-index: 20;
          `;
          ctx.container.appendChild(p);

          if (st.reducedMotion) {
            p.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`;
            const t = window.setTimeout(() => p.remove(), 450);
            ctx.onCleanup(() => window.clearTimeout(t));
            return;
          }

          const endFilter = st.mode === 'trick' ? `hue-rotate(${shift}deg) brightness(1.25)` : 'none';
          const a = p.animate(
            [
              { transform: 'translate(-50%,-50%) scale(0.4)', filter: 'hue-rotate(0deg)', opacity: 1 },
              { transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(1.15)`, filter: endFilter, opacity: 0 },
            ],
            { duration: dur, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
          );
          a.onfinish = () => p.remove();
        });
      };

      btn.addEventListener('click', fire);
      ctx.onAction('burst', fire);
      ctx.onUpdate(syncSwatches);
      syncSwatches();
    },
  },

  // 12. Capstone: Ultimate Juicy Like Button
  {
    id: 'ultimate-like-button',
    number: 12,
    track: 'particles',
    title: 'Ultimate Juicy Like Button',
    subtitle: 'All 11 particle tricks combined: polar spread, normalize, chaos slider, hue shift, popping ring & heart swell.',
    badge: 'CAPSTONE',
    summary:
      'The complete procedural Like button from Part 1. Turn up the Chaos slider to scale particle count, travel radius, size range, hue shift, and popping ring energy simultaneously.',
    whyItWorks:
      'Every parameter feeds cleanly through `normalize()` from a single `chaos` dial (0–100%), while `transform`, `opacity`, `filter: hue-rotate()`, and `animationend` cleanup keep it 60–120fps.',
    keyTakeaways: [
      'Single "Chaos" macro-parameter scales 6 sub-parameters smoothly via `normalize()`.',
      'Mixes stars, circles, and confetti squares with twinkling scale curves and staggered delays.',
      'Includes the React port reference right in the CodeMirror `React (Ref)` tab.',
    ],
    tags: ['capstone', 'like-button', 'particles', 'chaos', 'react'],
    controls: [
      { type: 'range', key: 'chaos', label: 'Chaos Level', min: 0, max: 100, step: 5, defaultValue: 55, unit: '%' },
      { type: 'toggle', key: 'confetti', label: 'Mix Stars & Confetti', defaultValue: true },
      { type: 'action', key: 'like', label: '♥ Mash Like!' },
    ],
    code: {
      html: `<button class="ultimate-like" id="like">
  <span class="heart">♥</span>
  <span class="count" id="num">42</span>
</button>`,
      css: `.ultimate-like {
  position: relative; display: inline-flex; align-items: center; gap: 10px;
  padding: 14px 24px; font-size: 20px; background: #FF3D8B; color: #fff;
  overflow: visible;
}
.heart { display: inline-block; font-size: 26px; }
.burst-ring {
  position: absolute; left: 50%; top: 50%; width: 52px; height: 52px;
  border-radius: 50%; border: 6px solid #FFE500; pointer-events: none;
  animation: ringOut 520ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes ringOut {
  from { transform: translate(-50%,-50%) scale(0.3); opacity: 1; }
  to   { transform: translate(-50%,-50%) scale(2.8); opacity: 0; border-width: 1px; }
}`,
      js: `const btn = document.getElementById('like');
const num = document.getElementById('num');
let likes = 42;

btn.addEventListener('click', () => {
  likes++;
  num.textContent = likes;

  const ring = document.createElement('span');
  ring.className = 'burst-ring';
  btn.appendChild(ring);
  ring.addEventListener('animationend', () => ring.remove(), { once: true });

  const count = 20;
  range(count).forEach((i) => {
    const p = document.createElement('span');
    const angle = normalize(i, 0, count, 0, 360) + random(-12, 12);
    const { x, y } = convertPolarToCartesian(angle, random(60, 120));
    const size = random(7, 13);
    p.style.cssText = \`
      position:absolute;left:50%;top:50%;width:\${size}px;height:\${size}px;
      border-radius:50%;border:2px solid #111;background:hsl(\${random(310,360)}deg 95% 60%);
      pointer-events:none;
    \`;
    btn.appendChild(p);
    const anim = p.animate([
      { transform: 'translate(-50%,-50%) scale(0.3)', filter: 'hue-rotate(0deg)', opacity: 1 },
      { transform: \`translate(-50%,-50%) translate(\${x}px,\${y}px) scale(1)\`, filter: 'hue-rotate(140deg)', opacity: 0 }
    ], { duration: random(550, 900), easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    anim.onfinish = () => p.remove();
  });
});`,
      react: `import React from 'react';
import { range, random, normalize, convertPolarToCartesian } from './math';

export function LikeButton({ chaos = 50 }) {
  const [particles, setParticles] = React.useState([]);

  function handleClick() {
    const count = Math.round(normalize(chaos, 0, 100, 8, 32));
    const next = range(count).map((i) => {
      const angle = normalize(i, 0, count, 0, 360) + random(-10, 10);
      const { x, y } = convertPolarToCartesian(angle, random(55, 130));
      return { id: crypto.randomUUID(), x, y, hue: random(310, 360) };
    });
    setParticles((prev) => [...prev, ...next]);
    window.setTimeout(() => {
      const ids = new Set(next.map((p) => p.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 950);
  }

  return (
    <button onClick={handleClick} className="relative">
      ♥ Like
      {particles.map((p) => (
        <span key={p.id} className="particle" style={{ '--x': p.x + 'px', '--y': p.y + 'px' }} />
      ))}
    </button>
  );
}`,
    },
    mountStage(ctx) {
      let likes = 128;
      ctx.container.innerHTML = `
        <div class="relative flex flex-col items-center gap-5">
          <button type="button" class="nb-btn nb-btn-pink text-xl px-8 py-4 relative z-10 overflow-visible" data-like>
            <span class="inline-block text-2xl" data-heart>♥</span>
            <span>Like this post</span>
            <span class="nb-badge nb-badge-yellow ml-1" data-count>${likes}</span>
          </button>
          <span class="font-mono text-xs text-white/75">Crank Chaos to 100% and switch to 0.2× Slow-Mo!</span>
        </div>
      `;
      const btn = ctx.container.querySelector<HTMLButtonElement>('[data-like]')!;
      const heart = ctx.container.querySelector<HTMLElement>('[data-heart]')!;
      const countEl = ctx.container.querySelector<HTMLElement>('[data-count]')!;

      const updateMetrics = () => {
        const chaos = Number(ctx.getState().params.chaos);
        ctx.setMetric('Chaos', `${chaos}%`);
        ctx.setMetric('Particles/Click', String(Math.round(normalize(chaos, 0, 100, 8, 42))));
      };

      const fire = () => {
        const st = ctx.getState();
        const chaos = Number(st.params.chaos);
        const scale = st.timeScale;
        likes++;
        countEl.textContent = String(likes);
        ctx.sound.playBurst(normalize(chaos, 0, 100, 0.8, 1.35));

        if (st.reducedMotion) {
          btn.animate([{ backgroundColor: '#00E676' }, { backgroundColor: '#FF3D8B' }], { duration: 300 });
          return;
        }

        heart.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(0.68)', offset: 0.22 },
            { transform: 'scale(1.42)', offset: 0.56 },
            { transform: 'scale(1)' },
          ],
          { duration: Math.round(520 / scale), easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
        );

        const ring = document.createElement('span');
        ring.style.cssText = `
          position: absolute; left: 50%; top: 50%; width: 64px; height: 64px;
          border-radius: 50%; border: 8px solid #FFE500; pointer-events: none; z-index: 5;
        `;
        ctx.container.appendChild(ring);
        const ringAnim = ring.animate(
          [
            { transform: 'translate(-50%,-50%) scale(0.3)', opacity: 1, borderWidth: '10px' },
            { transform: `translate(-50%,-50%) scale(${normalize(chaos, 0, 100, 1.8, 3.4)})`, opacity: 0, borderWidth: '1px' },
          ],
          { duration: Math.round(540 / scale), easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
        );
        ringAnim.onfinish = () => ring.remove();

        const count = Math.round(normalize(chaos, 0, 100, 8, 42));
        const maxDist = normalize(chaos, 0, 100, 75, 165);
        const hueShift = normalize(chaos, 0, 100, 35, 220);
        const useConfetti = Boolean(st.params.confetti);

        range(count).forEach((i) => {
          const angle = normalize(i, 0, count, 0, 360) + random(-14, 14);
          const dist = random(maxDist * 0.45, maxDist);
          const { x, y } = convertPolarToCartesian(angle, dist);
          const size = random(7, normalize(chaos, 0, 100, 11, 18));
          const dur = random(550, 1050) / scale;
          const delay = random(0, normalize(chaos, 0, 100, 40, 130)) / scale;

          const p = document.createElement('span');
          const shape = useConfetti ? sample(['circle', 'square', 'star'] as const) : 'circle';
          const bg = `hsl(${(325 + random(-35, 35) + 360) % 360}deg 96% 60%)`;
          if (shape === 'star') {
            p.textContent = '★';
            p.style.cssText = `
              position: absolute; left: 50%; top: 50%; font-size: ${size + 6}px;
              color: #FFE500; text-shadow: 2px 2px 0 #111; pointer-events: none; z-index: 20;
            `;
          } else {
            p.style.cssText = `
              position: absolute; left: 50%; top: 50%; width: ${size}px; height: ${size}px;
              border-radius: ${shape === 'circle' ? '50%' : '2px'};
              background: ${bg}; border: 2px solid #111; pointer-events: none; z-index: 20;
            `;
          }
          ctx.container.appendChild(p);
          const rot = random(-260, 260);
          const a = p.animate(
            [
              { transform: 'translate(-50%,-50%) scale(0.3) rotate(0deg)', filter: 'hue-rotate(0deg)', opacity: 1 },
              {
                transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(1.1) rotate(${rot * 0.6}deg)`,
                filter: `hue-rotate(${hueShift * 0.7}deg)`,
                opacity: 1,
                offset: 0.62,
              },
              {
                transform: `translate(-50%,-50%) translate(${x * 1.15}px,${y * 1.15 + 18}px) scale(0.15) rotate(${rot}deg)`,
                filter: `hue-rotate(${hueShift}deg)`,
                opacity: 0,
              },
            ],
            { duration: dur, delay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' },
          );
          a.onfinish = () => p.remove();
        });
      };

      btn.addEventListener('click', fire);
      ctx.onAction('like', fire);
      ctx.onUpdate(updateMetrics);
      updateMetrics();
    },
  },
];
