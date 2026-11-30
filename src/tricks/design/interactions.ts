import type { TrickDefinition } from '../../core/types';
import { bakeLinearSpring } from '../../core/springs';

export const designInteractionTricks: TrickDefinition[] = [
  // 25. The 4 Animation Categories & The Big Mistake
  {
    id: 'animation-categories',
    number: 25,
    track: 'design',
    title: '4 Animation Categories',
    subtitle: 'Give every animation a clear job: Tangible, Informative, Attention-Focusing, or Joyful.',
    badge: 'CRAFT',
    summary:
      'The #1 animation design mistake is bolting flashy effects onto an interface without intent. Every piece of motion should earn its place by serving one of four distinct UX jobs.',
    whyItWorks:
      'Tangible animations make controls feel physical; Informative transitions explain spatial changes; Attention-focusing pulses highlight urgent alerts; Joyful effects reward special moments—sparingly.',
    keyTakeaways: [
      '1. Tangible — tactile hover/press feedback (subtle, fast, always responsive).',
      '2. Informative — sliding tabs & expanding panels showing where UI came from.',
      '3. Attention-focusing — gentle notification badge pulse (never spam!).',
      '4. Joyful — celebratory particle burst reserved for meaningful milestones.',
    ],
    realWorldExamples: [
      {
        product: 'Stripe',
        where: 'Checkout Validation & Hero Mesh',
        detail:
          'Pairs fast tangible button presses and horizontal card-error headshakes with a barely perceptible ambient mesh gradient that never steals focus.',
        url: 'https://stripe.com',
      },
      {
        product: 'Linear',
        where: 'Issue Workflows & Modal Transitions',
        detail:
          'Prioritizes snappy 120ms tangible and informative transitions for daily navigation while deliberately omitting decorative loops that slow power users down.',
        url: 'https://linear.app',
      },
      {
        product: 'Khan Academy',
        where: 'Exercise Mastery Celebrations',
        detail:
          'Reserves joyful confetti bursts and chimes strictly for completing a lesson or reaching a mastery milestone, keeping routine quiz steps calm.',
        url: 'https://www.khanacademy.org',
      },
    ],
    tags: ['design', 'principles', 'tangible', 'informative', 'ux'],
    hasNaiveMode: true,
    naiveLabel: 'Noisy Portfolio (Mistake)',
    trickLabel: 'Intentional UI ✓',
    controls: [
      {
        type: 'select',
        key: 'focus',
        label: 'Highlight Category',
        defaultValue: 'all',
        options: [
          { value: 'all', label: 'All 4 Categories Together' },
          { value: 'tangible', label: '1. Tangible (Hover/Press)' },
          { value: 'informative', label: '2. Informative (Tab Slide)' },
          { value: 'attention', label: '3. Attention-Focusing (Alert)' },
          { value: 'joyful', label: '4. Joyful (Milestone)' },
        ],
      },
    ],
    code: {
      html: `<div class="demo">
  <button class="tangible">1. Tangible Press</button>
  <span class="badge">3. Alert (2)</span>
</div>`,
      css: `.demo { display: flex; gap: 16px; align-items: center; }
.tangible {
  border-radius: 999px;
  transition: transform 130ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 130ms ease-out;
}
.tangible:hover { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(0, 0, 0, 0.22); }
.tangible:active { transform: translateY(0) scale(0.97); box-shadow: 0 4px 10px rgba(0, 0, 0, 0.16); }
.badge {
  padding: 6px 14px; background: #F43F5E; color: #fff;
  border-radius: 999px; font: 700 12px monospace;
  box-shadow: 0 6px 16px rgba(244, 63, 94, 0.35);
  animation: gentlePing 2.4s ease-in-out infinite;
}
@keyframes gentlePing {
  0%, 80%, 100% { transform: scale(1); }
  90% { transform: scale(1.08); }
}`,
      js: `console.log('Notice how each motion has a clear UX purpose instead of bouncing nonstop!');`,
    },
    mountStage(ctx) {
      let activeTab = 0;
      ctx.container.innerHTML = `
        <div class="w-full max-w-lg grid grid-cols-2 gap-3.5" data-grid>
          <div class="p-4 rounded-2xl border border-white/15 bg-[#1E1A30]/90 shadow-lg flex flex-col gap-3 transition-opacity duration-200"
               style="box-shadow: 0 10px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06);" data-cat="tangible">
            <span class="font-mono text-[11px] font-semibold tracking-wide text-[#FBBF24]">1 · TANGIBLE</span>
            <button type="button" class="nb-btn nb-btn-yellow nb-btn-sm nb-btn-pill" data-tangible-btn>Press Me</button>
          </div>
          <div class="p-4 rounded-2xl border border-white/15 bg-[#1E1A30]/90 shadow-lg flex flex-col gap-3 transition-opacity duration-200"
               style="box-shadow: 0 10px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06);" data-cat="informative">
            <span class="font-mono text-[11px] font-semibold tracking-wide text-[#38BDF8]">2 · INFORMATIVE</span>
            <div class="ww-stage-track relative flex rounded-full p-1" data-tabs>
              <div class="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#38BDF8]"
                   style="box-shadow: 0 4px 12px rgba(56,189,248,0.4);" data-indicator></div>
              <button type="button" class="relative z-10 flex-1 py-1 font-mono text-xs font-bold cursor-pointer bg-transparent border-0" data-tab="0">Specs</button>
              <button type="button" class="relative z-10 flex-1 py-1 font-mono text-xs font-bold cursor-pointer bg-transparent border-0" data-tab="1">Logs</button>
            </div>
          </div>
          <div class="p-4 rounded-2xl border border-white/15 bg-[#1E1A30]/90 shadow-lg flex flex-col gap-3 transition-opacity duration-200"
               style="box-shadow: 0 10px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06);" data-cat="attention">
            <span class="font-mono text-[11px] font-semibold tracking-wide text-[#FB7185]">3 · ATTENTION</span>
            <div class="flex items-center gap-2">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] font-semibold"
                    style="background: rgba(244,63,94,0.22); color: #FDA4AF; border: 1px solid rgba(251,113,133,0.45); box-shadow: 0 0 16px rgba(244,63,94,0.25);" data-alert-pill>
                <span class="w-2 h-2 rounded-full bg-[#FB7185] inline-block"></span>1 NEW DEPLOY
              </span>
            </div>
          </div>
          <div class="p-4 rounded-2xl border border-white/15 bg-[#1E1A30]/90 shadow-lg flex flex-col gap-3 transition-opacity duration-200 relative overflow-visible"
               style="box-shadow: 0 10px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06);" data-cat="joyful">
            <span class="font-mono text-[11px] font-semibold tracking-wide text-[#34D399]">4 · JOYFUL</span>
            <button type="button" class="nb-btn nb-btn-sm nb-btn-pill relative"
                    style="background: #34D399; color: #06261A; border-color: transparent; box-shadow: 0 6px 16px -4px rgba(52,211,153,0.45);" data-joy-btn>★ Ship Release</button>
          </div>
        </div>
      `;

      const cards = Array.from(ctx.container.querySelectorAll<HTMLElement>('[data-cat]'));
      const indicator = ctx.container.querySelector<HTMLElement>('[data-indicator]')!;
      const tabs = Array.from(ctx.container.querySelectorAll<HTMLButtonElement>('[data-tab]'));
      const alertPill = ctx.container.querySelector<HTMLElement>('[data-alert-pill]')!;
      const joyBtn = ctx.container.querySelector<HTMLButtonElement>('[data-joy-btn]')!;
      const tangibleBtn = ctx.container.querySelector<HTMLButtonElement>('[data-tangible-btn]')!;

      let chaosAnims: Animation[] = [];

      const updateTabs = () => {
        const dur = ctx.getState().reducedMotion ? 0 : Math.round(240 / ctx.getState().timeScale);
        indicator.style.transition = `transform ${dur}ms cubic-bezier(0.16, 1, 0.3, 1)`;
        indicator.style.transform = `translateX(${activeTab * 100}%)`;
        tabs.forEach((t, i) => (t.style.color = i === activeTab ? '#072236' : '#FAF7F0'));
      };

      const sync = () => {
        const st = ctx.getState();
        const focus = String(st.params.focus);
        const naive = st.mode === 'naive';

        chaosAnims.forEach((a) => a.cancel());
        chaosAnims = [];

        cards.forEach((c, idx) => {
          const match = focus === 'all' || c.dataset.cat === focus;
          c.style.opacity = match ? '1' : '0.32';
          if (naive && !st.reducedMotion) {
            chaosAnims.push(
              c.animate(
                [
                  { transform: 'rotate(-3deg) scale(0.96)' },
                  { transform: 'rotate(3deg) scale(1.04)' },
                ],
                {
                  duration: Math.round((420 + idx * 90) / st.timeScale),
                  direction: 'alternate',
                  iterations: Infinity,
                  easing: 'ease-in-out',
                },
              ),
            );
          }
        });

        if (!naive && !st.reducedMotion) {
          chaosAnims.push(
            alertPill.animate(
              [
                { transform: 'scale(1)' },
                { transform: 'scale(1)', offset: 0.78 },
                { transform: 'scale(1.08)', offset: 0.9 },
                { transform: 'scale(1)' },
              ],
              { duration: Math.round(2200 / st.timeScale), iterations: Infinity },
            ),
          );
        }

        updateTabs();
        ctx.setMetric('Design Intent', naive ? 'Everything wiggles nonstop (distracting!)' : 'Purpose-driven hierarchy');
      };

      tabs.forEach((t) =>
        t.addEventListener('click', () => {
          activeTab = Number(t.dataset.tab);
          ctx.sound.playSwitch(activeTab === 1);
          updateTabs();
        }),
      );
      tangibleBtn.addEventListener('click', () => ctx.sound.playClick(true));
      joyBtn.addEventListener('click', () => {
        const st = ctx.getState();
        ctx.sound.playSuccess();
        if (!st.reducedMotion) {
          joyBtn.animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }],
            { duration: Math.round(320 / st.timeScale), easing: 'cubic-bezier(0.34,1.56,0.64,1)' },
          );
          const sparkleColors = ['#FBBF24', '#38BDF8', '#FB7185', '#34D399', '#C084FC', '#FB923C'];
          sparkleColors.forEach((color, idx) => {
            const dot = document.createElement('span');
            const angle = (idx / sparkleColors.length) * Math.PI * 2 - Math.PI / 4;
            const dist = 34 + (idx % 2) * 14;
            dot.style.cssText = `
              position: absolute; left: 50%; top: 50%; width: 7px; height: 7px;
              border-radius: 999px; background: ${color}; pointer-events: none; z-index: 30;
              box-shadow: 0 0 8px ${color};
            `;
            joyBtn.appendChild(dot);
            const anim = dot.animate(
              [
                { opacity: 1, transform: 'translate(-50%, -50%) scale(0.5)' },
                {
                  opacity: 0,
                  transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist}px)) scale(1.1)`,
                },
              ],
              { duration: Math.round(520 / st.timeScale), easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' },
            );
            anim.onfinish = () => dot.remove();
          });
        }
      });

      ctx.onUpdate(sync);
      ctx.onCleanup(() => chaosAnims.forEach((a) => a.cancel()));
      sync();
    },
  },

  // 26. The Button Scaling Trick
  {
    id: 'button-scaling-trick',
    number: 26,
    track: 'design',
    title: 'Button Scaling Trick',
    subtitle: 'Grow ONLY the background symmetrically in pixels so button text stays razor-sharp and undistorted.',
    badge: 'QUICK WIN',
    summary:
      'Putting `transform: scale(1.1)` on a wide button causes two subtle flaws: (1) it stretches way more horizontally than vertically (asymmetric growth!), and (2) it subtly blurs text and shifts baseline alignment.',
    whyItWorks:
      'Put the visual border/background on an `inset: 0` child or `::before` pseudo-element, and on `:hover` expand it symmetrically by an equal pixel amount (`inset: -5px`, or uniform transform on the background layer) while the text stays untouched and crisp!',
    keyTakeaways: [
      'Percentage `scale(1.1)` on a 240×48px button adds +24px width vs. only +4.8px height — awkward!',
      'Expanding a `::before` background layer with `inset: -5px` grows every edge by an exact 5px.',
      'Text stays 100% pixel-sharp with zero subpixel wobble or layout shift.',
    ],
    realWorldExamples: [
      {
        product: 'Josh W. Comeau',
        where: 'Category Pills & Subscribe Buttons',
        detail:
          'Expands an inset background pseudo-element on hover so wide pill buttons grow evenly in pixels on every edge while typography stays pixel-locked.',
        url: 'https://www.joshwcomeau.com',
      },
      {
        product: 'Vercel',
        where: 'Hero & Deploy CTA Buttons',
        detail:
          'Isolates hover expansion and subtle surface glow to a background layer behind the label so text never blurs or shifts baseline on hover.',
        url: 'https://vercel.com',
      },
      {
        product: 'Clerk',
        where: 'Interactive Auth & Action Buttons',
        detail:
          'Applies micro-expansion and surface sheen strictly to the button backdrop, keeping label kerning and icons razor-sharp across standard DPI displays.',
        url: 'https://clerk.com',
      },
    ],
    tags: ['button', 'hover', 'scale', 'pseudo-element', 'quick-win'],
    hasNaiveMode: true,
    naiveLabel: 'Naive scale(1.12)',
    trickLabel: 'Symmetric Background ✓',
    controls: [
      { type: 'range', key: 'growPx', label: 'Symmetric Growth', min: 2, max: 14, step: 1, defaultValue: 6, unit: 'px' },
      { type: 'toggle', key: 'forceHover', label: 'Lock Hover State (Inspect)', defaultValue: false },
    ],
    code: {
      html: `<button class="crisp-btn">
  <span class="bg" aria-hidden="true"></span>
  <span class="label">Subscribe to Newsletter</span>
</button>`,
      css: `.crisp-btn {
  position: relative;
  border: none;
  background: transparent;
  box-shadow: none;
  padding: 14px 36px;
  font-size: 16px;
  border-radius: 999px;
}
.crisp-btn .bg {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, #FBBF24, #FB923C);
  box-shadow: 0 10px 24px -4px rgba(251, 191, 36, 0.45);
  transition: inset 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.crisp-btn .label { position: relative; z-index: 1; color: #261605; font-weight: 700; }
/* Equal +6px growth on top, right, bottom, left — and text stays razor sharp! */
.crisp-btn:hover .bg { inset: -6px; }`,
      js: `console.log('Hover the button: background grows evenly on all 4 sides while text stays locked!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-6">
          <div class="p-9 rounded-2xl border border-dashed border-white/20 bg-[#1E1A30]/55 relative flex items-center justify-center shadow-lg">
            <button type="button" class="relative bg-transparent border-0 px-9 py-4 rounded-full cursor-pointer" data-btn>
              <span class="absolute rounded-full border border-white/25"
                    style="inset:0; background: linear-gradient(135deg, #FBBF24 0%, #FB923C 100%); box-shadow: 0 10px 24px -4px rgba(251,191,36,0.42), inset 0 1px 0 rgba(255,255,255,0.4);" data-bg></span>
              <span class="relative z-10 font-bold text-base sm:text-lg text-[#261605] tracking-tight" data-label>Get Instant Access Now</span>
            </button>
          </div>
          <p class="ww-stage-pill m-0 text-center max-w-md" style="white-space: normal; line-height: 1.45;" data-note></p>
        </div>
      `;
      const btn = ctx.container.querySelector<HTMLButtonElement>('[data-btn]')!;
      const bg = ctx.container.querySelector<HTMLElement>('[data-bg]')!;
      const note = ctx.container.querySelector<HTMLElement>('[data-note]')!;
      let hovered = false;

      const draw = () => {
        const st = ctx.getState();
        const px = Number(st.params.growPx);
        const active = hovered || Boolean(st.params.forceHover);
        const dur = st.reducedMotion ? 0 : Math.round(220 / st.timeScale);
        const naive = st.mode === 'naive';

        btn.style.transition = `transform ${dur}ms cubic-bezier(0.34, 1.56, 0.64, 1)`;
        bg.style.transition = `inset ${dur}ms cubic-bezier(0.34, 1.56, 0.64, 1)`;

        if (naive) {
          bg.style.inset = '0px';
          const factor = 1 + px * 0.025;
          btn.style.transform = active ? `scale(${factor.toFixed(2)})` : 'scale(1)';
          note.textContent = `Naive scale(${factor.toFixed(2)}): horizontal overhang is ~4× larger than vertical, and text scales up!`;
          ctx.setMetric('Text Transform', active ? `Scaled ${factor.toFixed(2)}×` : '1×');
        } else {
          btn.style.transform = 'none';
          bg.style.inset = active ? `${-px}px` : '0px';
          note.textContent = `Symmetric trick: background expands by an exact ${px}px on all 4 edges; text never blurs or shifts!`;
          ctx.setMetric('Text Transform', 'Locked 1.00× (Crisp!)');
        }
        ctx.setMetric('Hover Growth', active ? (naive ? 'Asymmetric %' : `+${px}px uniform`) : 'Rest');
      };

      btn.addEventListener('pointerenter', () => {
        hovered = true;
        ctx.sound.playTick(1.1);
        draw();
      });
      btn.addEventListener('pointerleave', () => {
        hovered = false;
        draw();
      });
      ctx.onUpdate(draw);
      draw();
    },
  },

  // 27. Boops!
  {
    id: 'boops',
    number: 27,
    track: 'design',
    title: 'Boops!',
    subtitle: 'Hover-triggered transient spring nudges that snap right back instead of getting stuck tilted.',
    badge: 'QUICK WIN',
    summary:
      'Rotating or shifting an icon on `:hover` often looks awkward and lopsided while the pointer rests on it. A "Boop" triggers a brief spring impulse (150ms `setTimeout`) and immediately springs back to rest—just like flicking a doorstop!',
    whyItWorks:
      'On `pointerenter`, set `isBooped = true` and schedule a short timeout (`150ms`) to flip it back to `false`. Paired with a bouncy spring easing, every hover feels playful, balanced, and alive.',
    keyTakeaways: [
      'Boops aren’t just for `rotate()` — apply them to `translateY`, `scale`, or individual SVG sub-parts!',
      'Always clear the timeout on unmount and skip the boop when `prefers-reduced-motion: reduce` is active.',
      'Compare Naive sticky `:hover` vs. Spring Boop across all 4 icons below.',
    ],
    realWorldExamples: [
      {
        product: 'Josh W. Comeau',
        where: 'Navigation Icons & Social Links',
        detail:
          'Pioneered the useBoop hook: pointerenter applies a brief 150ms spring impulse to icons and SVG sub-parts that immediately snaps back to rest.',
        url: 'https://www.joshwcomeau.com/react/boop/',
      },
      {
        product: 'Discord',
        where: 'Emoji Picker & Reaction Triggers',
        detail:
          'Triggers brief spring nudges on server action icons and reaction buttons so controls feel playful without staying lopsided under the cursor.',
        url: 'https://discord.com',
      },
      {
        product: 'Notion',
        where: 'Sidebar & Page Header Icons',
        detail:
          'Uses subtle transient icon micro-rotations and scale pops on hover so dense workspace navigation feels tactile yet composed.',
        url: 'https://www.notion.so',
      },
    ],
    tags: ['boop', 'hover', 'spring', 'micro-interaction', 'react', 'quick-win'],
    hasNaiveMode: true,
    naiveLabel: 'Sticky :hover',
    trickLabel: 'Spring Boop ✓',
    controls: [
      { type: 'range', key: 'rotation', label: 'Boop Rotation', min: 5, max: 45, step: 5, defaultValue: 22, unit: '°' },
      { type: 'range', key: 'timing', label: 'Hold Before Snap-Back', min: 80, max: 350, step: 10, defaultValue: 150, unit: 'ms' },
      { type: 'action', key: 'boopAll', label: '⚡ Boop All Icons!' },
    ],
    code: {
      html: `<div class="icons">
  <button class="icon-btn" data-boop="rotate">★</button>
  <button class="icon-btn" data-boop="hop">↑</button>
  <button class="icon-btn" data-boop="scale">♥</button>
</div>`,
      css: `.icons { display: flex; gap: 16px; }
.icon-btn {
  width: 68px; height: 68px; font-size: 28px;
  border-radius: 18px;
  display: grid; place-items: center;
  transition: transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1);
}`,
      js: `function attachBoop(el, transform, timing = 150) {
  let timer;
  el.addEventListener('pointerenter', () => {
    clearTimeout(timer);
    el.style.transform = transform;
    timer = setTimeout(() => { el.style.transform = 'none'; }, timing);
  });
}
attachBoop(document.querySelector('[data-boop="rotate"]'), 'rotate(24deg)');
attachBoop(document.querySelector('[data-boop="hop"]'), 'translateY(-10px)');
attachBoop(document.querySelector('[data-boop="scale"]'), 'scale(1.24)');`,
      react: `import React from 'react';

export function useBoop({ x = 0, y = 0, rotation = 0, scale = 1, timing = 150 }) {
  const [isBooped, setIsBooped] = React.useState(false);

  React.useEffect(() => {
    if (!isBooped) return;
    const id = window.setTimeout(() => setIsBooped(false), timing);
    return () => window.clearTimeout(id);
  }, [isBooped, timing]);

  const trigger = React.useCallback(() => setIsBooped(true), []);
  const style = {
    display: 'inline-block',
    transition: 'transform 480ms var(--spring-boop)',
    transform: isBooped
      ? \`translate(\${x}px, \${y}px) rotate(\${rotation}deg) scale(\${scale})\`
      : 'translate(0px, 0px) rotate(0deg) scale(1)',
  };
  return [style, trigger];
}`,
    },
    mountStage(ctx) {
      const items = [
        {
          id: 'star',
          label: 'Rotate',
          bg: 'linear-gradient(145deg, #FCD34D 0%, #FBBF24 100%)',
          ink: '#261605',
          shadow: '0 10px 24px -4px rgba(251,191,36,0.38)',
          kind: 'rotate',
          svg: `<svg viewBox="0 0 24 24" class="w-8 h-8" fill="currentColor" aria-hidden="true"><path d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"/></svg>`,
        },
        {
          id: 'bell',
          label: 'Ring',
          bg: 'linear-gradient(145deg, #7DD3FC 0%, #38BDF8 100%)',
          ink: '#072236',
          shadow: '0 10px 24px -4px rgba(56,189,248,0.38)',
          kind: 'ring',
          svg: `<svg viewBox="0 0 24 24" class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
        },
        {
          id: 'arrow',
          label: 'Nudge',
          bg: 'linear-gradient(145deg, #6EE7B7 0%, #34D399 100%)',
          ink: '#06261A',
          shadow: '0 10px 24px -4px rgba(52,211,153,0.38)',
          kind: 'nudge',
          svg: `<svg viewBox="0 0 24 24" class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg>`,
        },
        {
          id: 'heart',
          label: 'Pop',
          bg: 'linear-gradient(145deg, #FB7185 0%, #F43F5E 100%)',
          ink: '#FFFFFF',
          shadow: '0 10px 24px -4px rgba(244,63,94,0.42)',
          kind: 'pop',
          svg: `<svg viewBox="0 0 24 24" class="w-8 h-8" fill="currentColor" aria-hidden="true"><path d="M12 20.6l-1.45-1.32C5.4 14.6 2 11.5 2 7.75 2 4.7 4.42 2.4 7.5 2.4c1.74 0 3.41.81 4.5 2.09A5.99 5.99 0 0 1 16.5 2.4c3.08 0 5.5 2.3 5.5 5.35 0 3.75-3.4 6.85-8.55 11.54L12 20.6z"/></svg>`,
        },
      ];
      const spring = bakeLinearSpring({ stiffness: 300, damping: 11, mass: 1 });
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-5">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            ${items
              .map(
                (it) => `
              <button type="button" class="w-24 h-24 rounded-2xl border border-white/25 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                      style="background:${it.bg}; color:${it.ink}; box-shadow:${it.shadow}, inset 0 1px 0 rgba(255,255,255,0.35);" data-boop-item="${it.kind}">
                <span class="inline-flex items-center justify-center" data-glyph>${it.svg}</span>
                <span class="font-mono text-[11px] font-bold uppercase tracking-wide">${it.label}</span>
              </button>
            `,
              )
              .join('')}
          </div>
          <span class="ww-stage-pill text-center">Hover (or tap) any icon — keep your cursor on it to feel Boop vs Sticky :hover!</span>
        </div>
      `;

      const buttons = Array.from(ctx.container.querySelectorAll<HTMLButtonElement>('[data-boop-item]'));
      const timers = new Map<HTMLElement, number>();

      const getTransform = (kind: string, rot: number) => {
        if (kind === 'rotate') return `rotate(${rot}deg)`;
        if (kind === 'ring') return `rotate(${-rot}deg) scale(1.12)`;
        if (kind === 'nudge') return `translate(6px, -6px)`;
        return `scale(1.28)`;
      };

      const triggerOne = (btn: HTMLButtonElement) => {
        const st = ctx.getState();
        const glyph = btn.querySelector<HTMLElement>('[data-glyph]')!;
        const kind = btn.dataset.boopItem!;
        const rot = Number(st.params.rotation);
        const hold = Math.round(Number(st.params.timing) / st.timeScale);
        const springDur = Math.round(spring.durationMs / st.timeScale);

        ctx.sound.playBoop();
        if (st.reducedMotion) return;

        glyph.style.transition = `transform ${springDur}ms ${spring.linearFunction}`;
        glyph.style.transform = getTransform(kind, rot);

        const prev = timers.get(btn);
        if (prev) window.clearTimeout(prev);

        if (st.mode === 'trick') {
          const id = window.setTimeout(() => {
            glyph.style.transform = 'none';
          }, hold);
          timers.set(btn, id);
        }
      };

      buttons.forEach((btn) => {
        btn.addEventListener('pointerenter', () => triggerOne(btn));
        btn.addEventListener('click', () => triggerOne(btn));
        btn.addEventListener('pointerleave', () => {
          if (ctx.getState().mode === 'naive') {
            const glyph = btn.querySelector<HTMLElement>('[data-glyph]')!;
            glyph.style.transform = 'none';
          }
        });
      });

      ctx.onAction('boopAll', () => buttons.forEach((b, i) => window.setTimeout(() => triggerOne(b), i * 65)));
      ctx.onUpdate(() => {
        const st = ctx.getState();
        ctx.setMetric('Behavior', st.mode === 'trick' ? `Snap back after ${st.params.timing}ms` : 'Stays tilted on :hover');
      });
      ctx.onCleanup(() => timers.forEach((id) => window.clearTimeout(id)));
      ctx.setMetric('Behavior', 'Snap back after 150ms');
    },
  },

  // 28. Squash and Stretch
  {
    id: 'squash-and-stretch',
    number: 28,
    track: 'design',
    title: 'Squash and Stretch',
    subtitle: 'Disney’s #1 animation principle applied to bouncing UI and stretchy hover arrows.',
    badge: 'CRAFT',
    summary:
      'Rigid objects feel lifeless. Compressing vertically while expanding horizontally on impact (preserving apparent volume: `scaleX(1 + s) scaleY(1 - s)`) instantly gives shapes weight, elasticity, and charm—even on minimalist arrows!',
    whyItWorks:
      'In a bouncing ball, squash happens at the floor (`scaleX > 1, scaleY < 1`) and stretch happens during fastest ascent (`scaleX < 1, scaleY > 1`). In a UI link arrow, stretching the shaft SVG line (`scaleX`) while translating the arrowhead creates tactile momentum.',
    keyTakeaways: [
      'Preserve volume: whenever `scaleY` shrinks by `s`, expand `scaleX` by roughly `s`.',
      'Set `transform-origin: bottom center` so the ball squashes *against* the floor instead of floating.',
      'Even subtle 10–15% stretch transforms plain UI arrows into memorable details.',
    ],
    realWorldExamples: [
      {
        product: 'macOS Dock',
        where: 'Application Launch Icon Bounce',
        detail:
          'Applies subtle vertical stretch during liftoff and horizontal squash on impact so launching apps feel elastic and weighty rather than rigid.',
        url: 'https://www.apple.com/macos/',
      },
      {
        product: 'Duolingo',
        where: 'Duo Owl & Streak Flame Jumps',
        detail:
          'Uses volume-preserving squash-and-stretch curves on Duo and milestone streak flames to give learning rewards expressive cartoon charm.',
        url: 'https://www.duolingo.com',
      },
      {
        product: 'iOS Pull-to-Refresh',
        where: 'Elastic Overscroll Droplet & Spinners',
        detail:
          'Applies Disney’s squash-and-stretch principle to mobile overscroll indicators, stretching the droplet proportional to pull distance before snapping back.',
      },
    ],
    tags: ['disney', 'squash-and-stretch', 'arrows', 'bounce', 'craft'],
    hasAutoMotion: true,
    controls: [
      { type: 'range', key: 'squash', label: 'Squash & Stretch Amount', min: 0, max: 45, step: 5, defaultValue: 28, unit: '%' },
      { type: 'range', key: 'height', label: 'Bounce Height', min: 50, max: 145, step: 5, defaultValue: 110, unit: 'px' },
    ],
    code: {
      html: `<div class="stage">
  <div class="ball"></div>
  <div class="floor"></div>
</div>
<a class="stretchy-link" href="#demo">
  Read full guide
  <svg viewBox="0 0 36 16" width="36" height="16" fill="none">
    <line class="shaft" x1="2" y1="8" x2="22" y2="8" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
    <path class="head" d="M 18 3 L 25 8 L 18 13" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
</a>`,
      css: `.stage { height: 150px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; }
.ball {
  width: 46px; height: 46px; border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #FDA4AF, #F43F5E);
  box-shadow: 0 10px 22px rgba(244, 63, 94, 0.4);
  transform-origin: bottom center;
  animation: bounce 680ms cubic-bezier(0.28, 0.84, 0.42, 1) infinite alternate;
}
.floor { width: 120px; height: 4px; border-radius: 999px; background: rgba(36, 30, 46, 0.25); }
@keyframes bounce {
  0%   { transform: translateY(0) scaleX(1.28) scaleY(0.72); }
  25%  { transform: translateY(-28px) scaleX(0.86) scaleY(1.16); }
  100% { transform: translateY(-100px) scaleX(1) scaleY(1); }
}
.stretchy-link { display: inline-flex; align-items: center; gap: 8px; margin-top: 20px; font-weight: 700; color: inherit; text-decoration: none; }
.shaft { transform-box: fill-box; transform-origin: left center; transition: transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1); }
.head  { transition: transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1); }
.stretchy-link:hover .shaft { transform: scaleX(1.45); }
.stretchy-link:hover .head  { transform: translateX(9px); }`,
      js: `console.log('Hover "Read full guide" to feel the stretchy arrow shaft + sliding head!');`,
    },
    mountStage(ctx) {
      ctx.container.innerHTML = `
        <div class="w-full max-w-lg grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
          <div class="h-52 rounded-2xl border border-white/15 bg-[#1E1A30]/85 shadow-lg flex flex-col items-center justify-end p-4 relative overflow-hidden"
               style="box-shadow: 0 12px 28px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.06);">
            <div class="w-12 h-12 rounded-full border border-white/25 relative z-10"
                 style="background: radial-gradient(circle at 35% 30%, #FDA4AF 0%, #FB7185 45%, #E11D48 100%); box-shadow: 0 10px 24px rgba(244,63,94,0.42), inset 0 -3px 6px rgba(136,19,55,0.35); transform-origin: bottom center;" data-ball></div>
            <div class="w-14 h-2 rounded-full -mt-1 mb-0.5"
                 style="background: rgba(0,0,0,0.45); filter: blur(3px);" data-shadow></div>
            <div class="w-32 h-1 rounded-full bg-white/20"></div>
          </div>
          <div class="flex flex-col items-center gap-4">
            <span class="ww-stage-pill">STRETCHY ARROW · HOVER ME</span>
            <button type="button" class="nb-btn nb-btn-yellow nb-btn-pill text-base px-6 py-3 group" data-arrow-btn>
              <span>Explore Motion</span>
              <svg viewBox="0 0 44 18" class="w-11 h-5 overflow-visible" fill="none">
                <line data-shaft x1="2" y1="9" x2="24" y2="9" stroke="#261605" stroke-width="3.2" stroke-linecap="round"
                      style="transform-box:fill-box;transform-origin:left center;transition:transform 260ms cubic-bezier(0.34,1.56,0.64,1);"/>
                <path data-head d="M 20 3 L 28 9 L 20 15" stroke="#261605" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"
                      style="transition:transform 260ms cubic-bezier(0.34,1.56,0.64,1);"/>
              </svg>
            </button>
          </div>
        </div>
      `;

      const ball = ctx.container.querySelector<HTMLElement>('[data-ball]')!;
      const shadow = ctx.container.querySelector<HTMLElement>('[data-shadow]')!;
      const arrowBtn = ctx.container.querySelector<HTMLButtonElement>('[data-arrow-btn]')!;
      const shaft = ctx.container.querySelector<SVGLineElement>('[data-shaft]')!;
      const head = ctx.container.querySelector<SVGPathElement>('[data-head]')!;

      let anim: Animation | null = null;
      let shadowAnim: Animation | null = null;
      const rebuild = () => {
        const st = ctx.getState();
        const s = Number(st.params.squash) / 100;
        const h = Number(st.params.height);
        anim?.cancel();
        shadowAnim?.cancel();

        anim = ball.animate(
          [
            { transform: `translateY(0px) scaleX(${(1 + s).toFixed(2)}) scaleY(${(1 - s).toFixed(2)})` },
            {
              transform: `translateY(${(-h * 0.28).toFixed(1)}px) scaleX(${(1 - s * 0.55).toFixed(2)}) scaleY(${(1 + s * 0.55).toFixed(2)})`,
              offset: 0.24,
            },
            { transform: `translateY(${-h}px) scaleX(1) scaleY(1)` },
          ],
          {
            duration: 620,
            direction: 'alternate',
            iterations: Infinity,
            easing: 'cubic-bezier(0.28, 0.84, 0.42, 1)',
          },
        );
        shadowAnim = shadow.animate(
          [
            { transform: `scaleX(${(1 + s * 0.85).toFixed(2)})`, opacity: 0.85 },
            { transform: 'scaleX(0.45)', opacity: 0.22 },
          ],
          {
            duration: 620,
            direction: 'alternate',
            iterations: Infinity,
            easing: 'cubic-bezier(0.28, 0.84, 0.42, 1)',
          },
        );
        anim.playbackRate = st.timeScale;
        shadowAnim.playbackRate = st.timeScale;
        if (st.paused || st.reducedMotion) {
          anim.pause();
          shadowAnim.pause();
        }
        ctx.setMetric('Impact Scale', `X ${(1 + s).toFixed(2)} / Y ${(1 - s).toFixed(2)}`);
      };

      arrowBtn.addEventListener('pointerenter', () => {
        const st = ctx.getState();
        ctx.sound.playTick(1.15);
        if (st.reducedMotion) return;
        const factor = 1 + Number(st.params.squash) * 0.02;
        shaft.style.transform = `scaleX(${factor.toFixed(2)})`;
        head.style.transform = `translateX(${Math.round(Number(st.params.squash) * 0.42)}px)`;
      });
      arrowBtn.addEventListener('pointerleave', () => {
        shaft.style.transform = 'scaleX(1)';
        head.style.transform = 'translateX(0px)';
      });

      ctx.onUpdate(rebuild);
      ctx.onCleanup(() => {
        anim?.cancel();
        shadowAnim?.cancel();
      });
      rebuild();
    },
  },

  // 29. Asymmetrical Animations
  {
    id: 'asymmetrical-animations',
    number: 29,
    track: 'design',
    title: 'Asymmetrical Animations',
    subtitle: 'Snap in fast on `:hover` (90–140ms) and linger smoothly on exit (450–650ms) for a silky, responsive feel.',
    badge: 'QUICK WIN',
    summary:
      'Using the same transition duration for entering and leaving makes hover states feel either sluggish on arrival or abruptly jerky when your cursor sweeps across a nav bar.',
    whyItWorks:
      'Put the *exit* transition on the base selector (`.link { transition: 550ms ease-out }`) and override with a *snappy enter* transition inside `:hover` (`.link:hover { transition: 90ms ease-out }`). Sweeping across links leaves a gorgeous glowing comet trail!',
    keyTakeaways: [
      'CSS transitions use the `transition` rule of the **destination** state.',
      'Base rule = exit speed (450–650ms); `:hover` rule = enter speed (80–130ms).',
      'Sweep your pointer swiftly across the nav bar below to feel the comet-trail difference!',
    ],
    realWorldExamples: [
      {
        product: 'Linear',
        where: 'Customer Cards & Navigation Hover Glow',
        detail:
          'Snaps hover highlights in over ~80ms for instant tactile feedback, then lets surfaces linger and fade out over ~400ms as your pointer sweeps across.',
        url: 'https://linear.app',
      },
      {
        product: 'Josh W. Comeau',
        where: 'Dot-Grid & Popular-Content Hover Trails',
        detail:
          'Places the slow exit transition on the base rule and a snappy enter override inside :hover so fast pointer sweeps paint a soft comet trail.',
        url: 'https://www.joshwcomeau.com',
      },
      {
        product: 'Stripe',
        where: 'Top Navigation & Mega-Menu Links',
        detail:
          'Pairs near-instant hover activation with a gentler fade-out duration so sweeping diagonally across navigation links feels fluid instead of choppy.',
        url: 'https://stripe.com',
      },
    ],
    tags: ['asymmetrical', 'hover', 'transitions', 'nav', 'quick-win'],
    hasNaiveMode: true,
    naiveLabel: 'Symmetrical (300ms / 300ms)',
    trickLabel: 'Asymmetrical (80ms / 550ms) ✓',
    controls: [
      { type: 'range', key: 'enterMs', label: 'Enter Duration (:hover)', min: 30, max: 350, step: 10, defaultValue: 80, unit: 'ms' },
      { type: 'range', key: 'exitMs', label: 'Exit Duration (rest)', min: 150, max: 1100, step: 50, defaultValue: 550, unit: 'ms' },
    ],
    code: {
      html: `<nav class="nav">
  <a href="#1">Particles</a>
  <a href="#2">SVG Magic</a>
  <a href="#3">Springs</a>
  <a href="#4">Sound</a>
</nav>`,
      css: `.nav { display: flex; gap: 6px; }
.nav a {
  position: relative; padding: 10px 16px; font-weight: 700;
  text-decoration: none; color: inherit; border-radius: 12px;
  /* EXIT transition lives on the base state: slow & silky */
  transition: background-color 550ms ease-out, color 550ms ease-out;
}
.nav a:hover {
  background: #F43F5E; color: #FFFFFF;
  /* ENTER transition lives on :hover: instant & snappy! */
  transition: background-color 75ms ease-out, color 75ms ease-out;
}`,
      js: `console.log('Sweep your cursor quickly across the 4 links to see the trailing glow!');`,
    },
    mountStage(ctx) {
      const links = ['Particles', 'SVG Paths', 'Springs', 'Boops', 'Sound'];
      ctx.container.innerHTML = `
        <div class="flex flex-col items-center gap-6 w-full">
          <nav class="ww-stage-track flex flex-wrap justify-center gap-1.5 p-2 rounded-2xl shadow-lg" data-nav>
            ${links
              .map(
                (label) => `
              <button type="button" class="relative px-4 py-2.5 rounded-xl font-semibold text-sm text-[#FAF7F0] border border-transparent cursor-pointer bg-transparent overflow-hidden" data-link>
                <span class="relative z-10">${label}</span>
                <span class="absolute left-2.5 right-2.5 bottom-1 h-1 rounded-full bg-[#FBBF24]" style="transform:scaleX(0);" data-bar></span>
              </button>
            `,
              )
              .join('')}
          </nav>
          <p class="ww-stage-pill m-0 text-center">
            Sweep your mouse rapidly left ↔ right across all 5 links!
          </p>
        </div>
      `;

      const btns = Array.from(ctx.container.querySelectorAll<HTMLButtonElement>('[data-link]'));
      btns.forEach((btn, i) => {
        const bar = btn.querySelector<HTMLElement>('[data-bar]')!;
        btn.addEventListener('pointerenter', () => {
          const st = ctx.getState();
          const enterMs = st.mode === 'naive' ? 320 : Number(st.params.enterMs);
          const dur = st.reducedMotion ? 0 : Math.round(enterMs / st.timeScale);
          ctx.sound.playTick(0.9 + i * 0.08);
          btn.style.transition = `background-color ${dur}ms ease-out, color ${dur}ms ease-out, box-shadow ${dur}ms ease-out`;
          bar.style.transition = `transform ${dur}ms ease-out`;
          btn.style.backgroundColor = '#F43F5E';
          btn.style.boxShadow = '0 6px 18px rgba(244, 63, 94, 0.35)';
          bar.style.transform = 'scaleX(1)';
        });
        btn.addEventListener('pointerleave', () => {
          const st = ctx.getState();
          const exitMs = st.mode === 'naive' ? 320 : Number(st.params.exitMs);
          const dur = st.reducedMotion ? 0 : Math.round(exitMs / st.timeScale);
          btn.style.transition = `background-color ${dur}ms ease-out, color ${dur}ms ease-out, box-shadow ${dur}ms ease-out`;
          bar.style.transition = `transform ${dur}ms ease-out`;
          btn.style.backgroundColor = 'transparent';
          btn.style.boxShadow = 'none';
          bar.style.transform = 'scaleX(0)';
        });
      });

      const sync = () => {
        const st = ctx.getState();
        ctx.setMetric('Enter', st.mode === 'naive' ? '320ms' : `${st.params.enterMs}ms`);
        ctx.setMetric('Exit', st.mode === 'naive' ? '320ms' : `${st.params.exitMs}ms`);
      };
      ctx.onUpdate(sync);
      sync();
    },
  },
];
