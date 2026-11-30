import type { TrickDefinition } from '../../core/types';
import { random, range } from '../../core/math';
import { evaluateCubicBezier, formatCubicBezier, PRESET_CURVES, type CubicBezierTuple } from '../../core/bezier';

export const particleBasicTricks: TrickDefinition[] = [
  // 01. Particle Generation & Cleanup
  {
    id: 'particle-lifecycle',
    number: 1,
    track: 'particles',
    title: 'Particle Cleanup',
    subtitle: 'Spawn procedural DOM nodes and clean them up reliably without leaking memory.',
    badge: 'CORE',
    summary:
      'Procedural particles are ordinary DOM nodes created on demand. Without cleanup, every click leaves dead elements in the DOM forever—slowing layout and leaking memory.',
    whyItWorks:
      'Listening for `animationend` (with a fallback when `getAnimations()` is empty under reduced motion) or pairing a timeout with the animation duration keeps DOM node count pinned near zero.',
    keyTakeaways: [
      'Always remove spawned particles after their animation finishes (`particle.remove()`).',
      'Check `el.getAnimations().length === 0` so reduced-motion users do not leak nodes when `animationend` never fires.',
      'Flip between "Leaky (No Cleanup)" and "Cleaned Up" to watch the live DOM node counter.',
    ],
    realWorldExamples: [
      {
        product: 'X (Twitter)',
        where: 'Heart like burst cleanup',
        detail:
          'Every like spawns a ring and radial confetti around the heart icon, then tears down those temporary elements on animation end so long timeline scrolling never leaks DOM nodes.',
        url: 'https://x.com',
      },
      {
        product: 'Duolingo',
        where: 'Lesson XP & combo spark bursts',
        detail:
          'Correct answers fire celebratory spark bursts around the progress bar and remove each particle node immediately on `animationend` to keep mobile webviews smooth.',
        url: 'https://www.duolingo.com',
      },
      {
        product: 'Khan Academy',
        where: 'Exercise mastery confetti',
        detail:
          'Completing a practice streak spawns dozens of DOM confetti pieces and cleans them up reliably (with reduced-motion fallbacks) so students move to the next problem with zero DOM bloat.',
        url: 'https://www.khanacademy.org',
      },
    ],
    tags: ['dom', 'cleanup', 'animationend', 'memory', 'particles'],
    hasNaiveMode: true,
    naiveLabel: 'Leaky (No Cleanup)',
    trickLabel: 'Auto-Cleaned ✓',
    controls: [
      { type: 'range', key: 'count', label: 'Particles per click', min: 4, max: 32, step: 2, defaultValue: 14 },
      { type: 'range', key: 'duration', label: 'Lifespan', min: 300, max: 1400, step: 50, defaultValue: 750, unit: 'ms' },
      { type: 'action', key: 'burst', label: 'Spawn Burst!' },
      { type: 'action', key: 'purge', label: 'Purge Leaked Nodes' },
    ],
    code: {
      html: `<button id="like-btn">✨ Spawn Particles</button>
<div id="count" style="margin-top:14px;font-family:monospace;font-size:13px;">Active DOM particles: 0</div>`,
      css: `#like-btn { position: relative; overflow: visible; }
.particle {
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #FB7185;
  border: 1.5px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 3px 10px rgba(244, 63, 94, 0.35);
  pointer-events: none;
  animation: fadeOut 700ms ease-out forwards;
}
@keyframes fadeOut {
  from { opacity: 1; transform: scale(1); }
  to { opacity: 0; transform: scale(0.2); }
}`,
      js: `const btn = document.getElementById('like-btn');
const readout = document.getElementById('count');

function updateCount() {
  readout.textContent = 'Active DOM particles: ' + btn.querySelectorAll('.particle').length;
}

btn.addEventListener('click', () => {
  range(12).forEach(() => {
    const p = document.createElement('span');
    p.className = 'particle';
    p.style.top = random(0, 100) + '%';
    p.style.left = random(0, 100) + '%';
    btn.appendChild(p);

    // Clean up once the animation finishes (or immediately if reduced-motion disabled it)
    if (p.getAnimations().length === 0) {
      setTimeout(() => { p.remove(); updateCount(); }, 700);
    } else {
      p.addEventListener('animationend', () => {
        p.remove();
        updateCount();
      }, { once: true });
    }
  });
  updateCount();
});`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="relative flex flex-col items-center gap-5 w-full">
          <div class="relative flex items-center justify-center w-72 h-44 rounded-2xl border border-dashed border-white/20"
               style="background: rgba(30, 26, 48, 0.65); box-shadow: inset 0 2px 12px rgba(0, 0, 0, 0.28);" data-arena>
            <button type="button" class="nb-btn nb-btn-yellow nb-btn-pill text-base px-6 py-3 relative z-10" data-trigger>
              ★ Click to Spawn
            </button>
          </div>
          <p class="ww-stage-pill text-xs text-white/80 m-0 text-center" data-hint>
            Spam-click the button and watch the DOM particle count below.
          </p>
        </div>
      `;
      const arena = ctx.container.querySelector<HTMLElement>('[data-arena]')!;
      const btn = ctx.container.querySelector<HTMLButtonElement>('[data-trigger]')!;
      let spawnedTotal = 0;

      const updateMetrics = () => {
        const live = arena.querySelectorAll('.stage-dot').length;
        ctx.setMetric('Live DOM Nodes', String(live));
        ctx.setMetric('Total Spawned', String(spawnedTotal));
        ctx.setMetric('Cleanup', ctx.getState().mode === 'trick' ? 'Active' : 'DISABLED (Leaking!)');
      };

      const spawn = () => {
        const st = ctx.getState();
        const count = Number(st.params.count);
        const dur = Math.round(Number(st.params.duration) / st.timeScale);
        ctx.sound.playPop(random(0.92, 1.12));

        const colors = ['#FBBF24', '#38BDF8', '#FB7185', '#34D399', '#C084FC'];
        range(count).forEach(() => {
          const dot = document.createElement('span');
          const color = colors[Math.floor(Math.random() * colors.length)];
          dot.className = 'stage-dot';
          dot.style.cssText = `
            position: absolute;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            border: 1.5px solid rgba(255, 255, 255, 0.6);
            background: ${color};
            box-shadow: 0 0 12px ${color}66, 0 3px 8px rgba(0, 0, 0, 0.28);
            left: ${random(8, 92)}%;
            top: ${random(8, 92)}%;
            pointer-events: none;
            z-index: 20;
          `;
          arena.appendChild(dot);
          spawnedTotal++;

          const shouldClean = st.mode === 'trick';
          if (st.reducedMotion) {
            dot.style.opacity = '0.9';
            if (shouldClean) {
              const t = window.setTimeout(() => {
                dot.remove();
                updateMetrics();
              }, Math.min(dur, 400));
              ctx.onCleanup(() => window.clearTimeout(t));
            }
          } else {
            const anim = dot.animate(
              [
                { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
                { opacity: 0, transform: 'translate(-50%, -50%) scale(0.15)' },
              ],
              { duration: dur, easing: 'ease-out', fill: 'forwards' },
            );
            if (shouldClean) {
              anim.onfinish = () => {
                dot.remove();
                updateMetrics();
              };
            }
          }
        });
        updateMetrics();
      };

      btn.addEventListener('click', spawn);
      ctx.onAction('burst', spawn);
      ctx.onAction('purge', () => {
        arena.querySelectorAll('.stage-dot').forEach((n) => n.remove());
        updateMetrics();
      });
      ctx.onUpdate(updateMetrics);
      updateMetrics();
    },
  },

  // 02. Containment Strategies
  {
    id: 'containment-strategies',
    number: 2,
    track: 'particles',
    title: 'Containment Strategies',
    subtitle: 'Prevent particles positioned at 0%–100% from overflowing right and bottom edges.',
    badge: 'QUICK WIN',
    summary:
      'Because CSS positions elements by their top-left corner, random `top`/`left` values from 0% to 100% overflow the right and bottom edges by the particle’s full width and height.',
    whyItWorks:
      'Either center the anchor point with `transform: translate(-50%, -50%)` for symmetric edge overlap, or map the random offset across `calc(100% - var(--size))` for pixel-perfect containment.',
    keyTakeaways: [
      'Naive `0%–100%` causes lopsided overflow on right & bottom borders.',
      '`translate(-50%, -50%)` centers the anchor so particles straddle all 4 edges equally.',
      '`calc(var(--t) * (100% - var(--size)))` guarantees every pixel stays inside the container.',
    ],
    realWorldExamples: [
      {
        product: 'Slack',
        where: 'Emoji reaction bursts inside message rows',
        detail:
          'Message rows clip overflow to protect layout alignment, so micro-sparkles and badges use centered `translate(-50%, -50%)` or `calc(100% - size)` containment to stay crisply framed.',
        url: 'https://slack.com',
      },
      {
        product: 'Discord',
        where: 'Profile banner & Nitro card sparkles',
        detail:
          'Ambient sparkles floating inside rounded user cards map random offsets into `calc(100% - var(--size))` so stars never poke unevenly past the right or bottom edge.',
        url: 'https://discord.com',
      },
      {
        product: 'Stripe Checkout',
        where: 'Bounded card badges & tooltip accents',
        detail:
          'Floating indicators and celebratory dots inside checkout surfaces stay symmetrically positioned on all four edges instead of colliding with right/bottom clipping boundaries.',
        url: 'https://stripe.com/payments/checkout',
      },
    ],
    tags: ['containment', 'positioning', 'calc', 'transform', 'quick-win'],
    hasNaiveMode: true,
    naiveLabel: 'Naive (0%–100%)',
    trickLabel: 'Contained ✓',
    supportsSlowMo: false,
    controls: [
      {
        type: 'select',
        key: 'strategy',
        label: 'Trick Strategy',
        defaultValue: 'perfect',
        options: [
          { value: 'perfect', label: 'Perfect Containment (calc)' },
          { value: 'anchor', label: 'Centered Anchor (-50%, -50%)' },
        ],
      },
      { type: 'range', key: 'size', label: 'Particle Size', min: 14, max: 44, step: 2, defaultValue: 26, unit: 'px' },
      { type: 'range', key: 'count', label: 'Sample Count', min: 10, max: 60, step: 5, defaultValue: 30 },
      { type: 'action', key: 'scatter', label: 'Re-Scatter Particles' },
    ],
    code: {
      html: `<div class="box" id="box"></div>
<button id="go" style="margin-top:16px">Re-Scatter</button>`,
      css: `.box {
  position: relative;
  width: 240px;
  height: 150px;
  border-radius: 16px;
  border: 2px dashed rgba(251, 191, 36, 0.7);
  background: rgba(251, 191, 36, 0.09);
}
.star {
  position: absolute;
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: #38BDF8;
  border: 1.5px solid rgba(255, 255, 255, 0.55);
  box-shadow: 0 3px 10px rgba(56, 189, 248, 0.35);
  /* Perfect containment: random factor t in [0, 1] scaled into (100% - size) */
  left: calc(var(--rx) * (100% - var(--size)));
  top: calc(var(--ry) * (100% - var(--size)));
}`,
      js: `const box = document.getElementById('box');
function scatter() {
  box.innerHTML = '';
  range(24).forEach(() => {
    const s = document.createElement('span');
    s.className = 'star';
    s.style.setProperty('--size', '22px');
    s.style.setProperty('--rx', random(0, 1).toFixed(3));
    s.style.setProperty('--ry', random(0, 1).toFixed(3));
    box.appendChild(s);
  });
}
document.getElementById('go').addEventListener('click', scatter);
scatter();`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-5">
          <div class="relative w-72 h-48 rounded-2xl border-2 border-dashed"
               style="border-color: rgba(251, 191, 36, 0.65); background: rgba(251, 191, 36, 0.07); box-shadow: inset 0 2px 14px rgba(0, 0, 0, 0.25);" data-box></div>
          <p class="ww-stage-pill text-xs text-white/85 m-0 text-center" data-caption></p>
        </div>
      `;
      const box = ctx.container.querySelector<HTMLElement>('[data-box]')!;
      const caption = ctx.container.querySelector<HTMLElement>('[data-caption]')!;

      // Include extreme corner samples so overflow vs containment is immediately obvious
      let coords: Array<{ rx: number; ry: number }> = [];
      const regenerate = () => {
        const count = Number(ctx.getState().params.count);
        coords = [
          { rx: 0, ry: 0 },
          { rx: 1, ry: 0 },
          { rx: 0, ry: 1 },
          { rx: 1, ry: 1 },
          ...range(Math.max(0, count - 4)).map(() => ({ rx: random(0, 1), ry: random(0, 1) })),
        ];
        draw();
      };

      const draw = () => {
        const st = ctx.getState();
        const size = Number(st.params.size);
        const strategy = String(st.params.strategy);
        box.innerHTML = '';
        let overflowing = 0;

        coords.forEach(({ rx, ry }, i) => {
          const el = document.createElement('span');
          const isCorner = i < 4;
          el.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            border-radius: 50%;
            border: 1.5px solid rgba(255, 255, 255, 0.6);
            background: ${isCorner ? '#FB7185' : '#38BDF8'};
            box-shadow: ${isCorner ? '0 4px 14px rgba(251, 113, 133, 0.45)' : '0 4px 12px rgba(56, 189, 248, 0.35)'};
            opacity: 0.92;
          `;
          if (st.mode === 'naive') {
            el.style.left = `${rx * 100}%`;
            el.style.top = `${ry * 100}%`;
            if (rx > 0.85 || ry > 0.8) overflowing++;
          } else if (strategy === 'anchor') {
            el.style.left = `${rx * 100}%`;
            el.style.top = `${ry * 100}%`;
            el.style.transform = 'translate(-50%, -50%)';
          } else {
            el.style.left = `calc(${rx} * (100% - ${size}px))`;
            el.style.top = `calc(${ry} * (100% - ${size}px))`;
          }
          box.appendChild(el);
        });

        caption.textContent =
          st.mode === 'naive'
            ? 'Coral corner dots overflow the right & bottom borders!'
            : strategy === 'anchor'
              ? 'Anchor centered via translate(-50%, -50%): symmetric on all 4 edges.'
              : 'Perfect containment: calc(t * (100% - size)) keeps every dot inside.';
        ctx.setMetric('Mode', st.mode === 'naive' ? 'Naive 0–100%' : strategy);
        ctx.setMetric('Edge Spill', st.mode === 'naive' ? `${overflowing} spilling right/bottom` : '0 asymmetric');
      };

      ctx.onAction('scatter', () => {
        ctx.sound.playPop();
        regenerate();
      });
      ctx.onUpdate(() => {
        if (coords.length !== Number(ctx.getState().params.count)) regenerate();
        else draw();
      });
      regenerate();
    },
  },

  // 03. Partial Keyframes
  {
    id: 'partial-keyframes',
    number: 3,
    track: 'particles',
    title: 'Partial Keyframes',
    subtitle: 'Omit `from` or `to` so CSS interpolates smoothly from each element’s current value.',
    badge: 'QUICK WIN',
    summary:
      'Hardcoding both `from` and `to` inside `@keyframes` forces every element to jump to the same starting value first. Omitting `from` makes CSS read each element’s live computed style instead.',
    whyItWorks:
      'When a `@keyframes` block only declares `to { opacity: 0; }`, the browser implicitly synthesizes the `from` keyframe using the element’s current inline or computed property value—making reusable utility keyframes possible.',
    keyTakeaways: [
      'A `fadeToTransparent` utility keyframe (`to { opacity: 0 }`) works on elements starting at opacity 1.0, 0.6, or 0.25.',
      'No sudden brightness pop before fading out.',
      'Works in reverse too: omit `to` to animate into whatever destination CSS value an element already has.',
    ],
    realWorldExamples: [
      {
        product: 'Notion',
        where: 'Subtle toast & inline callout dismissals',
        detail:
          'Toasts and contextual menus at varying resting opacities fade out smoothly with a single `to { opacity: 0 }` keyframe instead of flashing bright first.',
        url: 'https://www.notion.so',
      },
      {
        product: 'Linear',
        where: 'Command palette & status hint fade-outs',
        detail:
          'Secondary UI hints resting at muted opacity (`0.6`–`0.8`) share one reusable fade-out utility keyframe that inherits each element’s computed opacity automatically.',
        url: 'https://linear.app',
      },
      {
        product: 'Apple iOS / Web',
        where: 'Dynamic banner & overlay opacity transitions',
        detail:
          'Translucent media captions and transient notification banners animate straight from their current opacity to zero without abrupt brightness jumps.',
        url: 'https://www.apple.com',
      },
    ],
    tags: ['keyframes', 'css', 'opacity', 'utility', 'quick-win'],
    hasNaiveMode: true,
    naiveLabel: 'Full Keyframe (Jumps!)',
    trickLabel: 'Partial Keyframe ✓',
    controls: [
      { type: 'range', key: 'duration', label: 'Fade Duration', min: 400, max: 2000, step: 100, defaultValue: 1100, unit: 'ms' },
      { type: 'action', key: 'trigger', label: 'Run Fade Animation' },
    ],
    code: {
      html: `<div class="row">
  <div class="box" style="opacity: 1.0">1.0</div>
  <div class="box" style="opacity: 0.6">0.6</div>
  <div class="box" style="opacity: 0.3">0.3</div>
</div>
<button id="run" style="margin-top:16px">Apply Partial Keyframe</button>`,
      css: `.row { display: flex; gap: 14px; }
.box {
  width: 72px; height: 72px;
  border-radius: 16px;
  background: #FB7185; color: #fff;
  border: 1.5px solid rgba(255, 255, 255, 0.35);
  box-shadow: 0 8px 20px rgba(244, 63, 94, 0.28);
  display: grid; place-items: center; font-weight: 700;
}
/* Omitting "from" inherits each box's own starting opacity! */
@keyframes fadeToTransparent {
  to { opacity: 0; }
}
.fading {
  animation: fadeToTransparent 1000ms ease-out;
}`,
      js: `const boxes = document.querySelectorAll('.box');
document.getElementById('run').addEventListener('click', () => {
  boxes.forEach((b) => {
    b.classList.remove('fading');
    void b.offsetWidth; // restart CSS animation
    b.classList.add('fading');
  });
});`,
    },
    mountStage(ctx) {
      const opacities = [1.0, 0.6, 0.3];
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-6">
          <div class="flex items-center gap-5" data-row>
            ${opacities
              .map(
                (op) => `
              <div class="flex flex-col items-center gap-2.5">
                <div class="w-20 h-20 rounded-2xl border border-white/30 flex items-center justify-center font-mono font-bold text-lg text-[#261605]"
                     style="background: linear-gradient(145deg, #FCD34D, #FBBF24); opacity:${op}; box-shadow: 0 10px 24px rgba(0, 0, 0, 0.32), 0 0 18px rgba(251, 191, 36, 0.22);" data-card data-op="${op}">
                  ${op.toFixed(1)}
                </div>
                <span class="font-mono text-xs text-white/70">opacity: ${op}</span>
              </div>
            `,
              )
              .join('')}
          </div>
          <button type="button" class="nb-btn nb-btn-cyan nb-btn-pill" data-go>▶ Trigger Keyframe</button>
          <p class="ww-stage-pill text-xs text-white/85 m-0 text-center" data-note></p>
        </div>
      `;
      const cards = Array.from(ctx.container.querySelectorAll<HTMLElement>('[data-card]'));
      const btn = ctx.container.querySelector<HTMLButtonElement>('[data-go]')!;
      const note = ctx.container.querySelector<HTMLElement>('[data-note]')!;

      const updateNote = () => {
        const isNaive = ctx.getState().mode === 'naive';
        note.textContent = isNaive
          ? 'Full keyframe: watch 0.6 and 0.3 flash UP to 1.0 before fading out!'
          : 'Partial keyframe: each tile fades cleanly from its own starting opacity.';
        ctx.setMetric('Keyframe', isNaive ? 'from { opacity: 1 } to { opacity: 0 }' : 'to { opacity: 0 }');
      };

      const run = () => {
        const st = ctx.getState();
        const dur = Math.round(Number(st.params.duration) / st.timeScale);
        ctx.sound.playWhoosh(1.1);
        cards.forEach((card) => {
          const baseOp = parseFloat(card.dataset.op || '1');
          card.getAnimations().forEach((a) => a.cancel());
          if (st.reducedMotion) {
            card.style.opacity = '0.15';
            const t = window.setTimeout(() => (card.style.opacity = String(baseOp)), 500);
            ctx.onCleanup(() => window.clearTimeout(t));
            return;
          }
          const keyframes =
            st.mode === 'naive' ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: baseOp }, { opacity: 0 }];
          card.animate(keyframes, { duration: dur, easing: 'ease-out' });
        });
      };

      btn.addEventListener('click', run);
      ctx.onAction('trigger', run);
      ctx.onUpdate(updateNote);
      updateNote();
    },
  },

  // 04. Transform vs Layout Dispersion (Subpixel Rendering)
  {
    id: 'transform-vs-layout',
    number: 4,
    track: 'particles',
    title: 'Transform vs. Layout',
    subtitle: 'Why animating `transform` is silky smooth while `top`/`left` stutters at whole pixels.',
    badge: 'CORE',
    summary:
      'Layout properties like `left` and `top` trigger main-thread layout/paint and snap to integer pixel coordinates. `transform: translate()` runs on the GPU compositor with subpixel anti-aliasing.',
    whyItWorks:
      'At slow speeds (try 0.2× Slow-Mo!), integer-pixel rounding on `left` visibly stair-steps across the screen, while `transform: translateX()` glides smoothly across fractional pixels.',
    keyTakeaways: [
      'Always animate `transform` and `opacity` for particle flight paths.',
      'Layout properties (`left`/`top`) snap to whole CSS pixels and force layout recalculation.',
      'Slow-motion mode exposes subpixel stair-stepping instantly.',
    ],
    realWorldExamples: [
      {
        product: 'Linear',
        where: 'Issue board drags & sidebar transitions',
        detail:
          'Kanban cards and sliding panels animate strictly with `transform: translate3d()` so high-refresh displays glide smoothly with zero main-thread layout thrash.',
        url: 'https://linear.app',
      },
      {
        product: 'Vercel',
        where: 'Dashboard card hover lifts & tab indicators',
        detail:
          'Active navigation underlines and elevated preview cards rely on GPU-composited transforms for subpixel-smooth movement across Retina screens.',
        url: 'https://vercel.com',
      },
      {
        product: 'Stripe',
        where: 'Interactive hero cards & pricing sliders',
        detail:
          'Continuous hover and scroll choreography stays on `transform` and `opacity` to eliminate visible pixel stair-stepping during gentle easing tails.',
        url: 'https://stripe.com',
      },
    ],
    tags: ['transform', 'performance', 'subpixel', 'gpu', 'compositor'],
    hasAutoMotion: true,
    controls: [
      { type: 'range', key: 'duration', label: 'Glide Duration', min: 1200, max: 6000, step: 200, defaultValue: 3200, unit: 'ms' },
      { type: 'range', key: 'distance', label: 'Travel Distance', min: 100, max: 300, step: 10, defaultValue: 220, unit: 'px' },
    ],
    code: {
      html: `<div class="track">
  <span class="label">left (snaps to integer px)</span>
  <div class="dot layout-dot"></div>
</div>
<div class="track">
  <span class="label">transform (GPU subpixel)</span>
  <div class="dot gpu-dot"></div>
</div>`,
      css: `.track {
  position: relative; width: 280px; height: 56px;
  border-radius: 14px; border: 1px solid rgba(36, 30, 46, 0.16);
  margin: 10px 0; background: rgba(255, 255, 255, 0.72);
  box-shadow: inset 0 2px 6px rgba(36, 30, 46, 0.06);
}
.label { position: absolute; top: 6px; left: 10px; font: 700 11px monospace; color: #635a70; }
.dot {
  position: absolute; bottom: 8px; left: 8px; width: 22px; height: 22px;
  border-radius: 50%; border: 1.5px solid rgba(255, 255, 255, 0.7);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.18);
}
.layout-dot { background: #FB923C; animation: moveLeft 4s linear infinite alternate; }
.gpu-dot { background: #34D399; animation: moveTransform 4s linear infinite alternate; }
@keyframes moveLeft { from { left: 8px; } to { left: 230px; } }
@keyframes moveTransform { from { transform: translateX(0); } to { transform: translateX(222px); } }`,
      js: `console.log('Watch closely: tangerine steps pixel-by-pixel, emerald glides subpixel-smooth!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="w-full max-w-md flex flex-col gap-4">
          <div class="ww-stage-track relative h-20 p-3.5">
            <div class="font-mono text-xs text-[#FB923C] font-semibold mb-2">TOP / LEFT (Main Thread · Integer Px Snap)</div>
            <div class="w-8 h-8 rounded-full border border-white/50 absolute bottom-3"
                 style="background: linear-gradient(135deg, #FDBA74, #FB923C); box-shadow: 0 4px 14px rgba(251, 146, 60, 0.45); left: 12px;" data-left-ball></div>
          </div>
          <div class="ww-stage-track relative h-20 p-3.5">
            <div class="font-mono text-xs text-[#34D399] font-semibold mb-2">TRANSFORM: TRANSLATE() (GPU · Subpixel Anti-Aliased)</div>
            <div class="w-8 h-8 rounded-full border border-white/50 absolute bottom-3"
                 style="background: linear-gradient(135deg, #6EE7B7, #34D399); box-shadow: 0 4px 14px rgba(52, 211, 153, 0.45); left: 12px;" data-gpu-ball></div>
          </div>
          <p class="ww-stage-pill text-xs text-white/80 m-0 text-center self-center">
            Switch to <strong>0.2× Slow-Mo</strong> above to see the tangerine ball visibly stair-step!
          </p>
        </div>
      `;
      const leftBall = ctx.container.querySelector<HTMLElement>('[data-left-ball]')!;
      const gpuBall = ctx.container.querySelector<HTMLElement>('[data-gpu-ball]')!;

      let raf = 0;
      let elapsed = 0;
      let lastTs = performance.now();

      const tick = (now: number) => {
        const dt = now - lastTs;
        lastTs = now;
        const st = ctx.getState();
        const dist = Number(st.params.distance);
        const dur = Number(st.params.duration);

        if (!st.paused && !st.reducedMotion) {
          elapsed += dt * st.timeScale;
        }
        const cycle = (elapsed % (dur * 2)) / dur;
        const t = cycle <= 1 ? cycle : 2 - cycle;
        const px = t * dist;

        // Explicitly snap layout ball to rounded px (emulating subpixel-less layout) while GPU uses exact fractional float
        leftBall.style.left = `${12 + Math.round(px)}px`;
        gpuBall.style.transform = `translateX(${px.toFixed(3)}px)`;

        ctx.setMetric('Layout X', `${Math.round(px)}px (snapped)`);
        ctx.setMetric('GPU Transform X', `${px.toFixed(2)}px`);
        raf = requestAnimationFrame(tick);
      };

      raf = requestAnimationFrame(tick);
      ctx.onCleanup(() => cancelAnimationFrame(raf));
    },
  },

  // 05. Timing Functions & Custom Bézier Curves
  {
    id: 'timing-bezier-curves',
    number: 5,
    track: 'particles',
    title: 'Timing & Bézier Curves',
    subtitle: 'Shape acceleration, deceleration, and playful overshoot with cubic-bezier(x1, y1, x2, y2).',
    badge: 'CORE',
    summary:
      'Every CSS easing keyword is a cubic Bézier curve mapping time (X) to progress (Y). Dragging Y past 1 creates snappy overshoot; pulling Y below 0 adds anticipation.',
    whyItWorks:
      'Entering elements & explosions want `ease-out` (burst fast, glide to rest). Exiting elements want `ease-in` (accelerate off-screen). On-screen glides want `ease-in-out`.',
    keyTakeaways: [
      'Steep slope = fast speed; flat slope = slow speed.',
      'Push y1 or y2 above 1 (or below 0) for overshoot & anticipation.',
      'Try the full "Match That Curve!" mini-game in the Arcade to train your eye.',
    ],
    realWorldExamples: [
      {
        product: 'Material Design 3',
        where: 'Emphasized Decelerate & Standard easing tokens',
        detail:
          'M3’s signature `cubic-bezier(0.05, 0.7, 0.1, 1)` accelerates immediately and glides softly to rest so sheets, dialogs, and transitions feel brisk yet calm.',
        url: 'https://m3.material.io/styles/motion/easing-and-duration/tokens-specs',
      },
      {
        product: 'Stripe Checkout',
        where: 'Payment form step & Express Checkout reveals',
        detail:
          'Custom ease-out Bézier curves give field expansions and validation states crisp responsiveness without feeling robotic or overly bouncy.',
        url: 'https://stripe.com/payments/checkout',
      },
      {
        product: 'Apple macOS & iOS',
        where: 'Popover, notification & focus transitions',
        detail:
          'System sheets and interactive controls pair rapid initial velocity with an extended deceleration tail to create Apple’s hallmark tactile weight.',
        url: 'https://developer.apple.com/design/human-interface-guidelines/motion',
      },
    ],
    tags: ['easing', 'cubic-bezier', 'timing-function', 'curves'],
    controls: [
      {
        type: 'select',
        key: 'preset',
        label: 'Curve Preset',
        defaultValue: 'overshoot',
        options: PRESET_CURVES.map((c) => ({ value: c.id, label: c.label })),
      },
      { type: 'range', key: 'x1', label: 'Handle 1 · X1', min: 0, max: 1, step: 0.02, defaultValue: 0.34 },
      { type: 'range', key: 'y1', label: 'Handle 1 · Y1', min: -0.6, max: 1.8, step: 0.02, defaultValue: 1.56 },
      { type: 'range', key: 'x2', label: 'Handle 2 · X2', min: 0, max: 1, step: 0.02, defaultValue: 0.64 },
      { type: 'range', key: 'y2', label: 'Handle 2 · Y2', min: -0.6, max: 1.8, step: 0.02, defaultValue: 1.0 },
      { type: 'range', key: 'duration', label: 'Duration', min: 300, max: 1800, step: 50, defaultValue: 800, unit: 'ms' },
      { type: 'action', key: 'replay', label: '▶ Replay Race' },
    ],
    code: {
      html: `<div class="track"><div class="puck" id="puck"></div></div>
<button id="go" style="margin-top:16px">Trigger Overshoot</button>`,
      css: `.track {
  width: 280px; height: 48px; border-radius: 14px;
  border: 1px solid rgba(36, 30, 46, 0.16);
  background: rgba(255, 255, 255, 0.78);
  box-shadow: inset 0 2px 6px rgba(36, 30, 46, 0.06);
  padding: 8px; position: relative;
}
.puck {
  width: 30px; height: 30px; border-radius: 10px;
  background: #FB7185; border: 1.5px solid rgba(255, 255, 255, 0.65);
  box-shadow: 0 4px 12px rgba(244, 63, 94, 0.35);
  transition: transform 750ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.puck.end { transform: translateX(226px); }`,
      js: `const puck = document.getElementById('puck');
document.getElementById('go').addEventListener('click', () => {
  puck.classList.toggle('end');
});`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="w-full max-w-lg flex flex-col gap-4 items-center">
          <div class="flex flex-col sm:flex-row items-center gap-6 w-full justify-center">
            <svg viewBox="-20 -65 240 280" class="w-48 h-52 rounded-2xl border border-white/15 bg-[#1E1A30]/85 shadow-lg shrink-0" data-graph>
              <rect x="0" y="0" width="200" height="200" rx="8" fill="none" stroke="rgba(255,255,255,0.16)" stroke-dasharray="4 4"/>
              <line x1="0" y1="200" x2="200" y2="0" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
              <line data-h1-line stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="3 3"/>
              <line data-h2-line stroke="#FB7185" stroke-width="1.5" stroke-dasharray="3 3"/>
              <path data-curve fill="none" stroke="#FBBF24" stroke-width="4" stroke-linecap="round" style="filter: drop-shadow(0 0 6px rgba(251, 191, 36, 0.45));"/>
              <circle cx="0" cy="200" r="3.5" fill="#FAF7F0" opacity="0.7"/>
              <circle cx="200" cy="0" r="3.5" fill="#FAF7F0" opacity="0.7"/>
              <circle data-h1-dot r="6.5" fill="#38BDF8" stroke="#1E1A30" stroke-width="2"/>
              <circle data-h2-dot r="6.5" fill="#FB7185" stroke="#1E1A30" stroke-width="2"/>
            </svg>
            <div class="flex-1 w-full flex flex-col gap-4">
              <div>
                <div class="font-mono text-xs text-white/75 mb-1.5">CUSTOM CURVE</div>
                <div class="ww-stage-track h-12 p-1.5 relative flex items-center">
                  <div class="w-8 h-8 rounded-xl border border-white/45"
                       style="background: linear-gradient(135deg, #FCD34D, #FBBF24); box-shadow: 0 4px 14px rgba(251, 191, 36, 0.45);" data-custom-puck></div>
                </div>
              </div>
              <div>
                <div class="font-mono text-xs text-white/55 mb-1.5">LINEAR REFERENCE</div>
                <div class="ww-stage-track h-12 p-1.5 relative flex items-center">
                  <div class="w-8 h-8 rounded-xl border border-white/45"
                       style="background: linear-gradient(135deg, #7DD3FC, #38BDF8); box-shadow: 0 4px 14px rgba(56, 189, 248, 0.4);" data-linear-puck></div>
                </div>
              </div>
              <button type="button" class="nb-btn nb-btn-yellow nb-btn-sm nb-btn-pill self-start" data-play>▶ Launch Race</button>
            </div>
          </div>
          <code class="ww-stage-pill text-xs text-[#FBBF24]" data-css-out></code>
        </div>
      `;

      const curvePath = ctx.container.querySelector<SVGPathElement>('[data-curve]')!;
      const h1Line = ctx.container.querySelector<SVGLineElement>('[data-h1-line]')!;
      const h2Line = ctx.container.querySelector<SVGLineElement>('[data-h2-line]')!;
      const h1Dot = ctx.container.querySelector<SVGCircleElement>('[data-h1-dot]')!;
      const h2Dot = ctx.container.querySelector<SVGCircleElement>('[data-h2-dot]')!;
      const customPuck = ctx.container.querySelector<HTMLElement>('[data-custom-puck]')!;
      const linearPuck = ctx.container.querySelector<HTMLElement>('[data-linear-puck]')!;
      const cssOut = ctx.container.querySelector<HTMLElement>('[data-css-out]')!;
      const playBtn = ctx.container.querySelector<HTMLButtonElement>('[data-play]')!;

      let lastPreset = String(ctx.getState().params.preset);
      let activeTuple: CubicBezierTuple = [0.34, 1.56, 0.64, 1];
      let toggled = false;

      const drawCurve = () => {
        const st = ctx.getState();
        const presetId = String(st.params.preset);
        if (presetId !== lastPreset) {
          lastPreset = presetId;
          const found = PRESET_CURVES.find((p) => p.id === presetId);
          if (found) activeTuple = [...found.tuple];
        } else {
          activeTuple = [
            Number(st.params.x1),
            Number(st.params.y1),
            Number(st.params.x2),
            Number(st.params.y2),
          ];
        }

        const [x1, y1, x2, y2] = activeTuple;
        const p1x = x1 * 200;
        const p1y = (1 - y1) * 200;
        const p2x = x2 * 200;
        const p2y = (1 - y2) * 200;

        curvePath.setAttribute('d', `M 0 200 C ${p1x} ${p1y}, ${p2x} ${p2y}, 200 0`);
        h1Line.setAttribute('x1', '0');
        h1Line.setAttribute('y1', '200');
        h1Line.setAttribute('x2', String(p1x));
        h1Line.setAttribute('y2', String(p1y));
        h2Line.setAttribute('x1', '200');
        h2Line.setAttribute('y1', '0');
        h2Line.setAttribute('x2', String(p2x));
        h2Line.setAttribute('y2', String(p2y));
        h1Dot.setAttribute('cx', String(p1x));
        h1Dot.setAttribute('cy', String(p1y));
        h2Dot.setAttribute('cx', String(p2x));
        h2Dot.setAttribute('cy', String(p2y));

        const css = formatCubicBezier(activeTuple);
        cssOut.textContent = `transition-timing-function: ${css};`;
        const midY = evaluateCubicBezier(activeTuple, 0.5);
        ctx.setMetric('Progress @ 50%', `${Math.round(midY * 100)}%`);
        ctx.setMetric('Overshoot?', y1 > 1 || y2 > 1 ? 'YES' : 'No');
      };

      const replay = () => {
        const st = ctx.getState();
        toggled = !toggled;
        const dur = Math.round(Number(st.params.duration) / st.timeScale);
        const css = formatCubicBezier(activeTuple);
        const trackW = customPuck.parentElement!.clientWidth - 46;
        const targetX = toggled ? Math.max(80, trackW) : 0;

        ctx.sound.playWhoosh(toggled ? 1.15 : 0.9);
        if (st.reducedMotion) {
          customPuck.style.transform = `translateX(${targetX}px)`;
          linearPuck.style.transform = `translateX(${targetX}px)`;
          return;
        }
        customPuck.style.transition = `transform ${dur}ms ${css}`;
        linearPuck.style.transition = `transform ${dur}ms linear`;
        customPuck.style.transform = `translateX(${targetX}px)`;
        linearPuck.style.transform = `translateX(${targetX}px)`;
      };

      playBtn.addEventListener('click', replay);
      ctx.onAction('replay', replay);
      ctx.onUpdate(drawCurve);
      drawCurve();
    },
  },

  // 06. Dynamic Keyframes via CSS Custom Properties
  {
    id: 'dynamic-keyframes',
    number: 6,
    track: 'particles',
    title: 'Dynamic CSS-Var Keyframes',
    subtitle: 'Parameterize a single `@keyframes` rule with CSS custom properties driven from JS.',
    badge: 'QUICK WIN',
    summary:
      'CSS `@keyframes` don’t need hardcoded pixel destinations. Reference `var(--x)` or `var(--osc)` inside the keyframe and assign distinct values per element—or bind them directly to user sliders!',
    whyItWorks:
      'One `@keyframes oscillate` declaration powers four pendulums with different amplitudes (or hundreds of particles flying to unique endpoints) with zero dynamically generated stylesheets.',
    keyTakeaways: [
      'Declare one reusable `@keyframes` rule using `var(--x)` / `var(--y)` / `var(--osc)`.',
      'Assign custom properties per element with `el.style.setProperty("--osc", value)`.',
      'Updating the CSS variable updates the running animation seamlessly without restarting it.',
    ],
    realWorldExamples: [
      {
        product: 'Josh W. Comeau',
        where: 'Dynamic particle & sparkle burst keyframes',
        detail:
          'One shared `@keyframes` rule reads per-element `--x` and `--y` custom properties so dozens of unique particle trajectories run purely in CSS with zero stylesheet generation.',
        url: 'https://www.joshwcomeau.com',
      },
      {
        product: 'Spotify',
        where: 'Now-playing animated equalizer bars',
        detail:
          'Animated audio level bars share a single scale keyframe while per-bar CSS variables vary amplitude and cadence effortlessly.',
        url: 'https://open.spotify.com',
      },
      {
        product: 'Apple Music',
        where: 'Live playback wave & ambient glow modulation',
        detail:
          'CSS custom properties tied to playback controls update animation amplitude and energy on the fly without resetting the running loop.',
        url: 'https://music.apple.com',
      },
    ],
    tags: ['css-variables', 'keyframes', 'dynamic', 'sliders', 'quick-win'],
    hasAutoMotion: true,
    controls: [
      { type: 'range', key: 'amplitude', label: 'Oscillation Amount', min: 0, max: 110, step: 2, defaultValue: 64, unit: 'px' },
      { type: 'range', key: 'rotation', label: 'Spin Twist', min: 0, max: 360, step: 15, defaultValue: 90, unit: 'deg' },
      { type: 'range', key: 'duration', label: 'Cycle Time', min: 500, max: 2400, step: 100, defaultValue: 1100, unit: 'ms' },
    ],
    code: {
      html: `<div class="pendulums">
  <div class="ball" style="--mult: 0.4"></div>
  <div class="ball" style="--mult: 0.7"></div>
  <div class="ball" style="--mult: 1.0"></div>
  <div class="ball" style="--mult: 1.3"></div>
</div>
<label style="margin-top:16px;font:700 13px monospace;">
  Amplitude: <input id="amp" type="range" min="0" max="90" value="50" />
</label>`,
      css: `:root { --amp: 50px; }
.pendulums { display: flex; flex-direction: column; gap: 12px; align-items: center; }
.ball {
  width: 28px; height: 28px;
  border-radius: 50%;
  background: #38BDF8;
  border: 1.5px solid rgba(255, 255, 255, 0.65);
  box-shadow: 0 4px 12px rgba(56, 189, 248, 0.38);
  animation: swing 1000ms ease-in-out infinite alternate;
}
@keyframes swing {
  from { transform: translateX(calc(var(--amp) * var(--mult) * -1)); }
  to   { transform: translateX(calc(var(--amp) * var(--mult))); }
}`,
      js: `const slider = document.getElementById('amp');
slider.addEventListener('input', (e) => {
  document.documentElement.style.setProperty('--amp', e.target.value + 'px');
});`,
    },
    mountStage(ctx) {
      const mults = [0.35, 0.65, 1.0, 1.35];
      const colors = ['#FBBF24', '#38BDF8', '#FB7185', '#34D399'];
      const inks = ['#261605', '#072236', '#FFFFFF', '#06261A'];
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-3.5 w-full" data-wrap>
          ${mults
            .map(
              (m, i) => `
            <div class="ww-stage-track w-full max-w-md h-12 flex items-center justify-center relative">
              <span class="absolute left-3 font-mono text-[11px] text-white/55">×${m}</span>
              <div class="w-9 h-9 rounded-xl border border-white/40 flex items-center justify-center font-mono text-xs font-bold"
                   style="background:${colors[i]}; color:${inks[i]}; box-shadow: 0 4px 14px ${colors[i]}55, 0 2px 6px rgba(0, 0, 0, 0.28); --mult:${m};" data-orb>
                ${i + 1}
              </div>
            </div>
          `,
            )
            .join('')}
        </div>
      `;
      const orbs = Array.from(ctx.container.querySelectorAll<HTMLElement>('[data-orb]'));
      const anims = orbs.map((orb, i) => {
        const m = mults[i];
        return orb.animate(
          [
            { transform: `translateX(calc(var(--dyn-amp, 64px) * ${-m})) rotate(calc(var(--dyn-rot, 90deg) * -1))` },
            { transform: `translateX(calc(var(--dyn-amp, 64px) * ${m})) rotate(var(--dyn-rot, 90deg))` },
          ],
          {
            duration: 1100,
            direction: 'alternate',
            iterations: Infinity,
            easing: 'ease-in-out',
          },
        );
      });

      const sync = () => {
        const st = ctx.getState();
        const amp = Number(st.params.amplitude);
        const rot = Number(st.params.rotation);
        const dur = Number(st.params.duration);
        ctx.container.style.setProperty('--dyn-amp', `${amp}px`);
        ctx.container.style.setProperty('--dyn-rot', `${rot}deg`);

        anims.forEach((a) => {
          a.effect?.updateTiming({ duration: dur });
          a.playbackRate = st.timeScale;
          if (st.paused || st.reducedMotion) a.pause();
          else a.play();
        });
        ctx.setMetric('--dyn-amp', `${amp}px`);
        ctx.setMetric('--dyn-rot', `${rot}deg`);
      };

      ctx.onUpdate(sync);
      ctx.onCleanup(() => anims.forEach((a) => a.cancel()));
      sync();
    },
  },
];
