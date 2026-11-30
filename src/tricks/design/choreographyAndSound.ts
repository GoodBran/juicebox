import type { TrickDefinition } from '../../core/types';
import { progressStore } from '../../core/progress';
import { clampedNormalize } from '../../core/math';

export const designChoreographyAndSoundTricks: TrickDefinition[] = [
  // 30. Action-Driven Animations
  {
    id: 'action-driven-animations',
    number: 30,
    track: 'design',
    title: 'Action-Driven Animations',
    subtitle: 'Give the same closing state different exit choreography depending on *which action* triggered it.',
    badge: 'CRAFT',
    summary:
      'A confirmation dialog has only two visual states (open / closed), yet two very different user intents: **Confirm** (sending data upward/forward with triumph) vs. **Cancel** (dropping/dismissing back down).',
    whyItWorks:
      'Store the last action (`data-action="confirm" | "cancel"`) when closing so CSS applies a distinct exit keyframe or transform per intent—and reset the action state before the next open.',
    keyTakeaways: [
      'State-based animations only ask "where am I?"; action-driven animations ask "how did I get here?"',
      'Confirm floats upward with green confirmation; Cancel drops downward quietly.',
      'Re-open mid-exit to verify clean interrupt recovery!',
    ],
    tags: ['action-driven', 'dialog', 'confirm', 'cancel', 'ux', 'craft'],
    controls: [
      { type: 'action', key: 'open', label: 'Open Confirmation Card' },
    ],
    code: {
      html: `<button id="open">Save User Profile</button>
<div class="card" id="card" data-state="closed">
  <p>Apply changes to production?</p>
  <div class="row">
    <button id="cancel">Cancel</button>
    <button id="confirm" style="background:#00E676">Confirm ✓</button>
  </div>
</div>`,
      css: `.card {
  margin-top: 16px; padding: 16px; width: 250px;
  border: 3px solid #111; background: #fff; box-shadow: 5px 5px 0 #111;
  transition: transform 340ms cubic-bezier(0.16, 1, 0.3, 1), opacity 260ms ease;
}
.row { display: flex; gap: 10px; justify-content: flex-end; }
.card[data-state="closed"][data-exit="cancel"]  { opacity: 0; transform: translateY(34px) scale(0.94); pointer-events: none; }
.card[data-state="closed"][data-exit="confirm"] { opacity: 0; transform: translateY(-48px) scale(1.06); pointer-events: none; }
.card[data-state="open"] { opacity: 1; transform: translateY(0) scale(1); }`,
      js: `const card = document.getElementById('card');
document.getElementById('open').addEventListener('click', () => {
  card.dataset.exit = '';
  card.dataset.state = 'open';
});
document.getElementById('cancel').addEventListener('click', () => {
  card.dataset.exit = 'cancel';
  card.dataset.state = 'closed';
});
document.getElementById('confirm').addEventListener('click', () => {
  card.dataset.exit = 'confirm';
  card.dataset.state = 'closed';
});`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-5 w-full">
          <button type="button" class="nb-btn nb-btn-yellow" data-open>💾 Save Changes</button>
          <div class="h-44 w-full flex items-center justify-center relative">
            <div class="nb-card p-5 w-72 flex flex-col gap-3" style="background:#FFFDF5; color:#111; opacity:0; pointer-events:none;" data-dialog>
              <div class="font-bold text-base">Deploy new animation build?</div>
              <p class="text-xs m-0" style="color:#444;">Watch how Confirm lifts upward while Cancel drops back down.</p>
              <div class="flex justify-end gap-2">
                <button type="button" class="nb-btn nb-btn-sm" data-cancel>Cancel</button>
                <button type="button" class="nb-btn nb-btn-sm nb-btn-mint" data-confirm>Confirm ✓</button>
              </div>
            </div>
            <div class="absolute bottom-0 font-mono text-xs text-white/75" data-log>Click "Save Changes" to open.</div>
          </div>
        </div>
      `;

      const openBtn = ctx.container.querySelector<HTMLButtonElement>('[data-open]')!;
      const card = ctx.container.querySelector<HTMLElement>('[data-dialog]')!;
      const cancelBtn = ctx.container.querySelector<HTMLButtonElement>('[data-cancel]')!;
      const confirmBtn = ctx.container.querySelector<HTMLButtonElement>('[data-confirm]')!;
      const log = ctx.container.querySelector<HTMLElement>('[data-log]')!;

      const setCard = (state: 'open' | 'confirm' | 'cancel') => {
        const st = ctx.getState();
        const dur = st.reducedMotion ? 10 : Math.round(360 / st.timeScale);
        card.style.transition = `transform ${dur}ms cubic-bezier(0.16, 1, 0.3, 1), opacity ${Math.round(dur * 0.78)}ms ease`;

        if (state === 'open') {
          ctx.sound.playPop(1.1);
          card.style.pointerEvents = 'auto';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0px) scale(1) rotate(0deg)';
          log.textContent = 'Dialog OPEN — choose Cancel vs Confirm!';
        } else if (state === 'confirm') {
          ctx.sound.playSuccess();
          card.style.pointerEvents = 'none';
          card.style.opacity = '0';
          card.style.transform = st.reducedMotion ? 'none' : 'translateY(-54px) scale(1.06)';
          log.textContent = 'CONFIRMED ↑ — lifted upward with celebratory momentum!';
        } else {
          ctx.sound.playSwitch(false);
          card.style.pointerEvents = 'none';
          card.style.opacity = '0';
          card.style.transform = st.reducedMotion ? 'none' : 'translateY(42px) scale(0.92) rotate(-2deg)';
          log.textContent = 'CANCELLED ↓ — dismissed downward back into rest.';
        }
        ctx.setMetric('Last Action', state.toUpperCase());
      };

      openBtn.addEventListener('click', () => setCard('open'));
      confirmBtn.addEventListener('click', () => setCard('confirm'));
      cancelBtn.addEventListener('click', () => setCard('cancel'));
      ctx.onAction('open', () => setCard('open'));
      setCard('open');
    },
  },

  // 31. Nested Transforms
  {
    id: 'nested-transforms',
    number: 31,
    track: 'design',
    title: 'Nested Transforms',
    subtitle: 'Layer independent `transform-origin`s and delayed spring physics on parent & child elements.',
    badge: 'CRAFT',
    summary:
      'Rotating a bomb icon as a single flat graphic looks stiff. Nesting the lit fuse inside the bomb body lets the body pivot from its bottom while the flexible fuse wiggles from its attachment point on a slightly delayed spring!',
    whyItWorks:
      'Parent transforms compose onto child transforms automatically. Giving the child its own `transform-origin` and a looser/delayed transition produces convincing secondary motion—just like Pixar follow-through!',
    keyTakeaways: [
      'Parent `<g class="bomb">` pivots at bottom-center with snappy easing.',
      'Child `<g class="fuse">` pivots where the cord exits the cap with extra overshoot & delay.',
      'Crank up the Magnitude slider and switch to 0.2× Slow-Mo to see the secondary whip!',
    ],
    tags: ['nested-transforms', 'follow-through', 'transform-origin', 'svg', 'craft'],
    hasNaiveMode: true,
    naiveLabel: 'Flat (Single Transform)',
    trickLabel: 'Nested Follow-Through ✓',
    controls: [
      { type: 'range', key: 'magnitude', label: 'Shake Magnitude', min: 10, max: 45, step: 5, defaultValue: 25, unit: '°' },
      { type: 'toggle', key: 'auto', label: 'Auto-Shake Loop', defaultValue: true },
      { type: 'action', key: 'shake', label: '💣 Shake Bomb!' },
    ],
    code: {
      html: `<button class="bomb-btn" id="bomb">
  <svg viewBox="0 0 100 100" width="90" height="90">
    <g class="bomb-body">
      <circle cx="48" cy="62" r="28" fill="#181C2E" stroke="#111" stroke-width="4"/>
      <rect x="40" y="29" width="16" height="10" rx="2" fill="#434659" stroke="#111" stroke-width="3"/>
      <g class="fuse">
        <path d="M 48 29 Q 54 12 72 15" fill="none" stroke="#FFE500" stroke-width="5" stroke-linecap="round"/>
        <circle cx="74" cy="15" r="7" fill="#FF3D8B"/>
      </g>
    </g>
  </svg>
</button>`,
      css: `.bomb-btn { background: #FFFDF5; padding: 14px; }
.bomb-body {
  transform-box: fill-box; transform-origin: 50% 90%;
  transition: transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fuse {
  transform-box: fill-box; transform-origin: 0% 100%;
  transition: transform 440ms cubic-bezier(0.34, 1.8, 0.64, 1) 45ms;
}
.bomb-btn:hover .bomb-body { transform: rotate(-18deg); }
.bomb-btn:hover .fuse      { transform: rotate(28deg) scale(1.1); }`,
      js: `console.log('Hover the bomb: notice the fuse whips with its own pivot and 45ms follow-through!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4">
          <button type="button" class="w-40 h-40 border-3 border-white bg-[#1D2238] flex items-center justify-center cursor-pointer overflow-visible"
                  style="box-shadow:6px 6px 0 #000;" data-bomb-btn aria-label="Shake bomb icon">
            <svg viewBox="0 0 120 120" class="w-32 h-32 overflow-visible">
              <g data-body style="transform-box:fill-box; transform-origin: 50% 88%;">
                <circle cx="56" cy="74" r="32" fill="#11131D" stroke="#FAF7EE" stroke-width="4"/>
                <circle cx="44" cy="63" r="7" fill="rgba(255,255,255,0.22)"/>
                <rect x="46" y="36" width="20" height="11" rx="2" fill="#6B728E" stroke="#FAF7EE" stroke-width="3"/>
                <g data-fuse style="transform-box:fill-box; transform-origin: 12% 95%;">
                  <path d="M 56 36 C 58 18, 72 14, 88 20" fill="none" stroke="#FFE500" stroke-width="6" stroke-linecap="round"/>
                  <g data-spark style="transform-box:fill-box; transform-origin: center;">
                    <path d="M 90 10 L 93 17 L 100 20 L 93 23 L 90 30 L 87 23 L 80 20 L 87 17 Z" fill="#FF3D8B" stroke="#FFE500" stroke-width="1.5"/>
                  </g>
                </g>
              </g>
            </svg>
          </button>
          <span class="font-mono text-xs text-white/75">Hover or click the bomb — watch the fuse whip independently!</span>
        </div>
      `;

      const btn = ctx.container.querySelector<HTMLButtonElement>('[data-bomb-btn]')!;
      const body = ctx.container.querySelector<SVGGElement>('[data-body]')!;
      const fuse = ctx.container.querySelector<SVGGElement>('[data-fuse]')!;
      const spark = ctx.container.querySelector<SVGGElement>('[data-spark]')!;
      let tiltDir = 1;

      const shake = () => {
        const st = ctx.getState();
        if (st.reducedMotion) return;
        const mag = Number(st.params.magnitude);
        const scale = st.timeScale;
        tiltDir *= -1;
        ctx.sound.playBoop();

        body.animate(
          [
            { transform: 'rotate(0deg)' },
            { transform: `rotate(${mag * tiltDir}deg)`, offset: 0.35 },
            { transform: `rotate(${-mag * 0.45 * tiltDir}deg)`, offset: 0.7 },
            { transform: 'rotate(0deg)' },
          ],
          { duration: Math.round(520 / scale), easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
        );

        if (st.mode === 'trick') {
          fuse.animate(
            [
              { transform: 'rotate(0deg)' },
              { transform: `rotate(${-mag * 1.15 * tiltDir}deg)`, offset: 0.4 },
              { transform: `rotate(${mag * 0.9 * tiltDir}deg)`, offset: 0.72 },
              { transform: 'rotate(0deg)' },
            ],
            { duration: Math.round(680 / scale), delay: Math.round(45 / scale), easing: 'cubic-bezier(0.34, 1.65, 0.64, 1)' },
          );
          spark.animate(
            [
              { transform: 'scale(1) rotate(0deg)' },
              { transform: 'scale(1.45) rotate(90deg)', offset: 0.45 },
              { transform: 'scale(1) rotate(180deg)' },
            ],
            { duration: Math.round(560 / scale), delay: Math.round(70 / scale), easing: 'ease-out' },
          );
        }
      };

      btn.addEventListener('click', shake);
      btn.addEventListener('pointerenter', shake);
      ctx.onAction('shake', shake);

      const loop = window.setInterval(() => {
        const st = ctx.getState();
        if (st.params.auto && !st.paused && !st.reducedMotion) shake();
      }, 1500);
      ctx.onCleanup(() => window.clearInterval(loop));
      ctx.onUpdate(() => {
        ctx.setMetric('Hierarchy', ctx.getState().mode === 'trick' ? '3 nested origins (Body → Fuse → Spark)' : '1 flat transform');
      });
      ctx.setMetric('Hierarchy', '3 nested origins (Body → Fuse → Spark)');
    },
  },

  // 32. Staggered Animations
  {
    id: 'staggered-animations',
    number: 32,
    track: 'design',
    title: 'Staggered Animations',
    subtitle: 'Choreograph dropdowns and lists using CSS `--index` + `calc(var(--index) * var(--stagger))`.',
    badge: 'QUICK WIN',
    summary:
      'Animating every item inside a menu simultaneously creates a split second of visual chaos. Staggering each element by 30–60ms guides the eye cleanly from container → items → accent mascot.',
    whyItWorks:
      'Give each item an inline `--i: 0, 1, 2...` custom property and set `animation-delay: calc(var(--i) * var(--stagger))` with `animation-fill-mode: backwards` so delayed items stay hidden until their cue.',
    keyTakeaways: [
      'Keep staggers tight (30–65ms per item) and cap max delay so long lists never feel sluggish.',
      'Always use `animation-fill-mode: backwards` (or `both`) so items don’t flash visible before their delay.',
      'Try **0.2× Slow-Mo** above to inspect the container → list → badge choreography!',
    ],
    tags: ['stagger', 'choreography', 'dropdown', 'css-variables', 'quick-win'],
    hasNaiveMode: true,
    naiveLabel: 'All At Once (0ms)',
    trickLabel: 'Staggered Sequence ✓',
    controls: [
      { type: 'range', key: 'stagger', label: 'Stagger Step', min: 15, max: 140, step: 5, defaultValue: 55, unit: 'ms' },
      { type: 'action', key: 'replay', label: '▶ Replay Dropdown' },
    ],
    code: {
      html: `<button id="toggle">Toggle Menu</button>
<ul class="menu" id="menu">
  <li style="--i: 0">01 · Particles & Math</li>
  <li style="--i: 1">02 · SVG Self-Drawing</li>
  <li style="--i: 2">03 · Spring Physics</li>
  <li style="--i: 3">04 · Boops & Sound</li>
</ul>`,
      css: `.menu {
  list-style: none; padding: 12px; margin-top: 12px; width: 240px;
  border: 3px solid #111; background: #fff; box-shadow: 5px 5px 0 #111;
}
.menu li {
  padding: 8px 10px; font-weight: 700; border-bottom: 2px solid #eee;
}
.menu.open li {
  animation: slideIn 320ms cubic-bezier(0.16, 1, 0.3, 1) backwards;
  animation-delay: calc(var(--i) * 55ms);
}
@keyframes slideIn {
  from { opacity: 0; transform: translateY(10px); }
}`,
      js: `const menu = document.getElementById('menu');
document.getElementById('toggle').addEventListener('click', () => {
  menu.classList.remove('open');
  void menu.offsetWidth;
  menu.classList.add('open');
});
menu.classList.add('open');`,
    },
    mountStage(ctx) {
      const items = [
        { title: 'Particles & Polar Math', tag: 'TRK 01', color: '#FFE500' },
        { title: 'SVG Self-Drawing Paths', tag: 'TRK 02', color: '#00E5FF' },
        { title: 'Spring Physics & linear()', tag: 'TRK 02', color: '#00E676' },
        { title: 'Boops & Nested Motion', tag: 'TRK 03', color: '#FF3D8B' },
      ];
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-4 w-full max-w-sm">
          <button type="button" class="nb-btn nb-btn-yellow nb-btn-sm self-start" data-open>▾ Open Choreographed Menu</button>
          <div class="w-full border-3 border-black bg-[#FFFDF5] text-[#111] p-4 relative overflow-hidden"
               style="box-shadow:6px 6px 0 #000;" data-panel>
            <div class="flex flex-col gap-2" data-list>
              ${items
                .map(
                  (it, i) => `
                <div class="flex items-center justify-between px-3 py-2 border-2 border-black font-bold text-sm"
                     style="background:#fff;" data-row="${i}">
                  <span>${it.title}</span>
                  <span class="font-mono text-[10px] px-1.5 py-0.5 border border-black" style="background:${it.color};">${it.tag}</span>
                </div>
              `,
                )
                .join('')}
            </div>
            <div class="mt-3 px-3 py-1.5 border-2 border-black font-mono text-xs font-bold flex items-center justify-between"
                 style="background:#FFE500;" data-mascot>
              <span>★ Box-Model Mascot Arrives Last!</span>
              <span>✨</span>
            </div>
          </div>
        </div>
      `;

      const openBtn = ctx.container.querySelector<HTMLButtonElement>('[data-open]')!;
      const panel = ctx.container.querySelector<HTMLElement>('[data-panel]')!;
      const rows = Array.from(ctx.container.querySelectorAll<HTMLElement>('[data-row]'));
      const mascot = ctx.container.querySelector<HTMLElement>('[data-mascot]')!;

      const replay = () => {
        const st = ctx.getState();
        const scale = st.timeScale;
        const step = st.mode === 'naive' ? 0 : Number(st.params.stagger);
        ctx.sound.playPop(1.1);

        if (st.reducedMotion) return;

        panel.animate(
          [
            { opacity: 0, transform: 'translateY(-10px) scale(0.96)' },
            { opacity: 1, transform: 'translateY(0) scale(1)' },
          ],
          { duration: Math.round(240 / scale), easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
        );

        rows.forEach((row, idx) => {
          const delay = st.mode === 'naive' ? 0 : Math.round((70 + idx * step) / scale);
          row.animate(
            [
              { opacity: 0, transform: 'translateY(12px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: Math.round(280 / scale), delay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' },
          );
        });

        const mascotDelay = st.mode === 'naive' ? 0 : Math.round((90 + rows.length * step) / scale);
        mascot.animate(
          [
            { opacity: 0, transform: 'translateX(36px)' },
            { opacity: 1, transform: 'translateX(0)' },
          ],
          { duration: Math.round(340 / scale), delay: mascotDelay, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'backwards' },
        );

        ctx.setMetric('Per-Item Delay', `${step}ms`);
        ctx.setMetric('Total Sequence', `${Math.round(90 + rows.length * step + 340)}ms`);
      };

      openBtn.addEventListener('click', replay);
      ctx.onAction('replay', replay);
      ctx.onUpdate(() => ctx.setMetric('Per-Item Delay', ctx.getState().mode === 'naive' ? '0ms' : `${ctx.getState().params.stagger}ms`));
      replay();
    },
  },

  // 33. Personalized / Adaptive Animations
  {
    id: 'personalized-animations',
    number: 33,
    track: 'design',
    title: 'Adaptive Animations',
    subtitle: 'Reward first-time visitors with rich delight, then automatically speed up for power users.',
    badge: 'CRAFT',
    summary:
      'A dramatic 800ms drawer entrance delights a newcomer on Visit #1—and infuriates a daily power user on Visit #40. Count interactions in `localStorage` and tighten the duration automatically with `clampedNormalize()`!',
    whyItWorks:
      'You never have to choose between "boring for new users" and "annoying for regulars." Mapping `uses` from `[1..8]` to `[750ms..140ms]` gives everyone the right tempo automatically.',
    keyTakeaways: [
      'Track interaction frequency locally in `localStorage` (zero backend needed!).',
      'Use `clampedNormalize(count, 1, 8, 750, 140)` to compress duration smoothly.',
      'Click "Open Command Palette" 8 times below and feel it adapt to your mastery!',
    ],
    tags: ['personalized', 'adaptive', 'localStorage', 'normalize', 'ux'],
    controls: [
      { type: 'action', key: 'trigger', label: '⚡ Trigger Repeat Action' },
      { type: 'action', key: 'resetCount', label: '↺ Reset My Visit Counter' },
    ],
    code: {
      html: `<button id="go">Open Menu (Click repeatedly!)</button>
<div id="info" style="margin-top:12px;font:700 13px monospace;"></div>
<div class="drawer" id="drawer">✨ Adaptive Panel</div>`,
      css: `.drawer {
  margin-top: 14px; padding: 18px 28px;
  background: #00E5FF; color: #111; border: 3px solid #111;
  box-shadow: 5px 5px 0 #111; font-weight: 700;
}`,
      js: `const drawer = document.getElementById('drawer');
const info = document.getElementById('info');
let uses = 0;

document.getElementById('go').addEventListener('click', () => {
  uses++;
  // First click: 800ms delight. By click 8+: snappy 130ms power-user speed!
  const duration = Math.round(clampedNormalize(uses, 1, 8, 800, 130));
  info.textContent = \`Click #\${uses} → duration: \${duration}ms\`;
  drawer.animate([
    { opacity: 0, transform: 'translateY(28px) scale(0.92)' },
    { opacity: 1, transform: 'translateY(0) scale(1)' }
  ], { duration, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
});`,
    },
    mountStage(ctx) {
      const KEY = 'adaptive-demo';
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-5 w-full max-w-md">
          <div class="flex items-center gap-3">
            <button type="button" class="nb-btn nb-btn-cyan" data-go>⚡ Trigger Action</button>
            <button type="button" class="nb-btn nb-btn-sm" data-reset>↺ Reset Count</button>
          </div>
          <div class="w-full h-32 border-2 border-white/25 bg-black/35 flex items-center justify-center overflow-hidden">
            <div class="px-6 py-4 border-3 border-black font-bold text-black text-base"
                 style="background:#FFE500; box-shadow:5px 5px 0 #000;" data-drawer>
              🚀 Command Palette Opened
            </div>
          </div>
          <div class="w-full">
            <div class="flex justify-between font-mono text-xs text-white/75 mb-1">
              <span>First-Time Delight (820ms)</span>
              <span>Power User (120ms)</span>
            </div>
            <div class="h-3 border-2 border-white/40 bg-black/50">
              <div class="h-full bg-[#00E676] transition-all duration-150" data-meter></div>
            </div>
          </div>
        </div>
      `;

      const goBtn = ctx.container.querySelector<HTMLButtonElement>('[data-go]')!;
      const resetBtn = ctx.container.querySelector<HTMLButtonElement>('[data-reset]')!;
      const drawer = ctx.container.querySelector<HTMLElement>('[data-drawer]')!;
      const meter = ctx.container.querySelector<HTMLElement>('[data-meter]')!;

      const syncReadout = (uses: number) => {
        const durationMs = Math.round(clampedNormalize(Math.max(1, uses), 1, 8, 820, 120));
        const pct = clampedNormalize(uses, 0, 8, 0, 100);
        meter.style.width = `${pct}%`;
        ctx.setMetric('Saved Clicks', String(uses));
        ctx.setMetric('Adapted Duration', `${durationMs}ms`);
        return durationMs;
      };

      const trigger = () => {
        const uses = progressStore.incrementPersonalizedCount(KEY);
        const dur = syncReadout(uses);
        const st = ctx.getState();
        ctx.sound.playPop(clampedNormalize(uses, 1, 8, 0.9, 1.35));
        if (st.reducedMotion) return;

        drawer.animate(
          [
            { opacity: 0, transform: 'translateY(36px) scale(0.88) rotate(-3deg)' },
            { opacity: 1, transform: 'translateY(0) scale(1) rotate(0deg)' },
          ],
          { duration: Math.round(dur / st.timeScale), easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
        );
      };

      const reset = () => {
        progressStore.resetPersonalizedCount(KEY);
        ctx.sound.playClick();
        syncReadout(0);
      };

      goBtn.addEventListener('click', trigger);
      resetBtn.addEventListener('click', reset);
      ctx.onAction('trigger', trigger);
      ctx.onAction('resetCount', reset);
      syncReadout(progressStore.getPersonalizedCount(KEY));
    },
  },

  // 34. Web Sound Design Tips & Tactile Audio
  {
    id: 'sound-design-tips',
    number: 34,
    track: 'design',
    title: 'Web Sound Design',
    subtitle: 'Make audio feel physical—not robotic—using multi-sample variation, on/off pairs, and pitch ramps.',
    badge: 'CRAFT',
    summary:
      'Sound effects are "tangible animations for the ears." Playing the exact same static sample on every tick sounds artificial. Adding subtle pitch variation, distinct press/release tones, and ascending pitch on sliders turns UI into an instrument.',
    whyItWorks:
      'In real life, no two button clicks sound identical. A ±7% pitch/timbre jitter eliminates machine-gun fatigue, distinct on/off frequencies communicate state cleanly, and pitch climbing gives instant analog feedback.',
    keyTakeaways: [
      'Tip #1: Multi-sample variation — subtly randomize pitch/sample so repeated clicks feel organic.',
      'Tip #2: On/Off pairs — slightly brighter pitch for ON/down, warmer lower pitch for OFF/up.',
      'Tip #3: Pitch ramps — raise playback pitch as a user drags a slider or builds a combo streak!',
      'Tip #4: Always provide a clean mute toggle (see the masthead speaker icon).',
    ],
    tags: ['sound', 'web-audio', 'howler', 'pitch', 'tactile', 'craft'],
    hasNaiveMode: true,
    naiveLabel: 'Static Single Sample',
    trickLabel: 'Varied + Pitch Ramp ✓',
    supportsSlowMo: false,
    controls: [
      { type: 'range', key: 'slider', label: 'Drag Quickly (Listen!)', min: 0, max: 20, step: 1, defaultValue: 8 },
      { type: 'action', key: 'burst', label: '🎵 Play Celebration Chord' },
    ],
    code: {
      html: `<div style="display:flex;flex-direction:column;gap:14px;align-items:center;">
  <button id="click">Click Rapidly (Organic Detune)</button>
  <button id="toggle" style="background:#00E5FF">Switch: OFF</button>
  <input id="dial" type="range" min="0" max="16" value="4" style="width:220px"/>
</div>`,
      css: `button { min-width: 240px; }`,
      js: `const AudioCtx = window.AudioContext || window.webkitAudioContext;
let ctx;
function tone(freq, endFreq, dur = 0.05) {
  ctx = ctx || new AudioCtx();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + dur + 0.01);
}

// 1. Multi-sample jitter
document.getElementById('click').addEventListener('click', () => {
  const jitter = random(0.92, 1.09);
  tone(520 * jitter, 160 * jitter);
});

// 2. Distinct ON/OFF tones
let on = false;
const sw = document.getElementById('toggle');
sw.addEventListener('click', () => {
  on = !on;
  sw.textContent = 'Switch: ' + (on ? 'ON' : 'OFF');
  on ? tone(340, 680, 0.06) : tone(520, 240, 0.06);
});

// 3. Ascending pitch slider
document.getElementById('dial').addEventListener('input', (e) => {
  const pitch = normalize(Number(e.target.value), 0, 16, 0.75, 1.65);
  tone(640 * pitch, 380 * pitch, 0.03);
});`,
    },
    mountStage(ctx) {
      let switchOn = false;
      let combo = 0;
      let lastSlider = Number(ctx.getState().params.slider);

      ctx.container.innerHTML = `
        <div class="w-full max-w-lg grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="p-4 border-2 border-white/30 bg-black/35 flex flex-col items-center gap-3">
            <span class="font-mono text-[11px] text-[#FFE500]">TIP 1 · VARIATION</span>
            <button type="button" class="nb-btn nb-btn-yellow nb-btn-sm w-full" data-tap>Tap Fast!</button>
            <span class="font-mono text-[11px] text-white/70" data-tap-info>Ready</span>
          </div>
          <div class="p-4 border-2 border-white/30 bg-black/35 flex flex-col items-center gap-3">
            <span class="font-mono text-[11px] text-[#00E5FF]">TIP 2 · ON / OFF</span>
            <button type="button" class="nb-btn nb-btn-sm w-full" data-switch>OFF ○</button>
            <span class="font-mono text-[11px] text-white/70">Rising vs Falling</span>
          </div>
          <div class="p-4 border-2 border-white/30 bg-black/35 flex flex-col items-center gap-3">
            <span class="font-mono text-[11px] text-[#FF3D8B]">TIP 3 · PITCH STREAK</span>
            <button type="button" class="nb-btn nb-btn-pink nb-btn-sm w-full" data-streak>Combo ×0</button>
            <span class="font-mono text-[11px] text-white/70">Climbs musical scale!</span>
          </div>
        </div>
        <div class="mt-5 font-mono text-xs text-white/75 text-center" data-mute-warn></div>
      `;

      const tapBtn = ctx.container.querySelector<HTMLButtonElement>('[data-tap]')!;
      const tapInfo = ctx.container.querySelector<HTMLElement>('[data-tap-info]')!;
      const swBtn = ctx.container.querySelector<HTMLButtonElement>('[data-switch]')!;
      const streakBtn = ctx.container.querySelector<HTMLButtonElement>('[data-streak]')!;
      const muteWarn = ctx.container.querySelector<HTMLElement>('[data-mute-warn]')!;

      const syncWarn = () => {
        muteWarn.textContent = ctx.sound.isMuted()
          ? '🔇 Sound is currently MUTED in the top bar — unmute to hear these tips!'
          : '🔊 Audio live (pure Web Audio API — zero audio files!). Drag the slider on the right to hear pitch ramp!';
        ctx.setMetric('Audio Mode', ctx.getState().mode === 'naive' ? 'Flat Robot Pitch' : 'Organic Multi-Sample + Ramp');
      };

      tapBtn.addEventListener('click', () => {
        const varied = ctx.getState().mode === 'trick';
        ctx.sound.playClick(varied);
        tapInfo.textContent = varied ? `Sample #${Math.floor(Math.random() * 4) + 1}` : 'Same sample';
      });

      swBtn.addEventListener('click', () => {
        switchOn = !switchOn;
        swBtn.textContent = switchOn ? 'ON ●' : 'OFF ○';
        swBtn.className = `nb-btn nb-btn-sm w-full ${switchOn ? 'nb-btn-mint' : ''}`;
        if (ctx.getState().mode === 'trick') ctx.sound.playSwitch(switchOn);
        else ctx.sound.playClick(false);
      });

      let streakReset: number | null = null;
      streakBtn.addEventListener('click', () => {
        combo = (combo % 10) + 1;
        streakBtn.textContent = `Combo ×${combo}`;
        const pitch = ctx.getState().mode === 'trick' ? 0.8 + combo * 0.1 : 1;
        ctx.sound.playPop(pitch);
        if (streakReset) window.clearTimeout(streakReset);
        streakReset = window.setTimeout(() => {
          combo = 0;
          streakBtn.textContent = 'Combo ×0';
        }, 1600);
      });

      ctx.onAction('burst', () => ctx.sound.playSuccess());
      ctx.onUpdate((st) => {
        const val = Number(st.params.slider);
        if (val !== lastSlider) {
          lastSlider = val;
          const pitch = st.mode === 'trick' ? 0.72 + (val / 20) * 0.95 : 1;
          ctx.sound.playTick(pitch);
        }
        syncWarn();
      });
      ctx.onCleanup(() => {
        if (streakReset) window.clearTimeout(streakReset);
      });
      syncWarn();
    },
  },
];
