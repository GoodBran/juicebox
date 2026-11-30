import { html, render } from 'lit-html';
import { ALL_TRICKS, getTrickById } from '../tricks/registry';
import { BADGE_PALETTE } from '../core/types';
import { progressStore } from '../core/progress';
import { soundEngine } from '../core/sound';
import { router } from '../core/router';
import { renderRichText } from './richText';

interface UtilitySnippet {
  id: string;
  title: string;
  badge: string;
  description: string;
  code: string;
}

const SNIPPETS: UtilitySnippet[] = [
  {
    id: 'math-core',
    title: 'range(), random(), clamp(), normalize(), clampedNormalize()',
    badge: 'MATH',
    description: 'The essential creative-coding utility belt for particle spread, sliders, and adaptive durations.',
    code: `export const range = (start, end, step = 1) => {
  const out = [];
  if (end === undefined) { end = start; start = 0; }
  for (let i = start; i < end; i += step) out.push(i);
  return out;
};
export const random = (min, max) => Math.random() * (max - min) + min;
export const clamp = (val, min = 0, max = 1) => Math.max(min, Math.min(max, val));
export const normalize = (val, cMin, cMax, nMin = 0, nMax = 1) =>
  (nMax - nMin) * ((val - cMin) / (cMax - cMin)) + nMin;
export const clampedNormalize = (val, cMin, cMax, nMin = 0, nMax = 1) =>
  clamp(normalize(val, cMin, cMax, nMin, nMax), Math.min(nMin, nMax), Math.max(nMin, nMax));`,
  },
  {
    id: 'polar',
    title: 'convertPolarToCartesian(angleDeg, distance)',
    badge: 'TRIG',
    description: 'Turn polar angles and radii into crisp radial CSS transform coordinates.',
    code: `export const convertPolarToCartesian = (angleDeg, distance) => {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: Math.cos(rad) * distance, y: Math.sin(rad) * distance };
};`,
  },
  {
    id: 'self-draw',
    title: 'Zero-JS Self-Drawing SVG Path',
    badge: 'SVG',
    description: 'Normalize any SVG path length to 1 so one CSS keyframe draws every stroke cleanly.',
    code: `<path pathLength="1" d="M 10 80 Q 95 10 180 80" class="self-draw" />

<style>
.self-draw {
  stroke-dasharray: 1.04;
  stroke-dashoffset: 1.04;
  animation: draw 1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes draw { to { stroke-dashoffset: 0; } }
</style>`,
  },
  {
    id: 'spring-token',
    title: '@supports CSS linear() Spring Token',
    badge: 'SPRINGS',
    description: 'Store both the linear() curve and its baked settling duration with a safe cubic-bezier fallback.',
    code: `:root {
  --spring-snappy: cubic-bezier(0.34, 1.56, 0.64, 1);
  --spring-snappy-time: 320ms;

  @supports (animation-timing-function: linear(0, 1)) {
    --spring-snappy: linear(0, 0.014 1%, 0.214 4.4%, 1.158 16.5%, 1.219 19.6%, 0.961 39.2%, 1.009 64.5%, 1);
    --spring-snappy-time: 640ms;
  }
}`,
  },
  {
    id: 'boop-vanilla',
    title: 'Vanilla attachBoop() Micro-Interaction',
    badge: 'CRAFT',
    description: 'Trigger a brief spring impulse on hover and automatically snap back to rest.',
    code: `export function attachBoop(el, transform, timing = 150) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  let timer;
  const trigger = () => {
    clearTimeout(timer);
    el.style.transform = transform;
    timer = setTimeout(() => { el.style.transform = 'none'; }, timing);
  };
  el.addEventListener('pointerenter', trigger);
  return () => { clearTimeout(timer); el.removeEventListener('pointerenter', trigger); };
}`,
  },
  {
    id: 'reduced-motion',
    title: 'Opt-In Motion Accessibility Pattern',
    badge: 'A11Y',
    description: 'Default to static clarity and opt into spatial animation only when motion is allowed.',
    code: `.card {
  transition: background-color 180ms ease;
}
@media (prefers-reduced-motion: no-preference) {
  .card:hover {
    transform: translate(-3px, -3px);
    transition: transform 140ms cubic-bezier(0.16, 1, 0.3, 1);
  }
}`,
  },
];

export function mountToolkitView(container: HTMLElement): () => void {
  let copiedId: string | null = null;

  const paint = () => {
    const studiedTotal = progressStore.getStudiedCount();
    const pct = Math.round((studiedTotal / Math.max(1, ALL_TRICKS.length)) * 100);
    const nextTrick = ALL_TRICKS.find((t) => !progressStore.isStudied(t.id)) ?? ALL_TRICKS[0];
    const bookmarks = progressStore
      .getBookmarks()
      .map((id) => getTrickById(id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));

    render(
      html`
        <div class="nb-shell py-7 sm:py-9">
          <div class="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <span class="nb-badge nb-badge-mint mb-2">Cheat Sheet &amp; Progress</span>
              <h1 class="ww-display text-3xl sm:text-4xl font-bold tracking-tight m-0">
                Animation Utility Toolkit
              </h1>
            </div>
            <div class="nb-badge nb-badge-yellow px-4 py-2 font-mono text-xs font-semibold">
              Progress: ${studiedTotal} / ${ALL_TRICKS.length} Tricks Practiced
            </div>
          </div>

          <!-- Unified Progress Banner -->
          <section class="ww-hero-card p-6 mb-9 flex flex-wrap items-center justify-between gap-5">
            <div class="flex flex-col gap-2 flex-1 min-w-[240px]">
              <div class="flex items-center justify-between gap-3">
                <span class="font-bold text-base">Overall Progress</span>
                <span class="font-mono text-xs font-semibold" style="color: var(--nb-muted);">
                  ${studiedTotal} / ${ALL_TRICKS.length} completed (${pct}%)
                </span>
              </div>
              <div class="h-3 rounded-full overflow-hidden" style="background: var(--nb-surface-alt);">
                <div
                  class="h-full rounded-full"
                  style=${`width:${pct}%; background: linear-gradient(90deg, var(--nb-pink), var(--nb-yellow), var(--nb-mint)); transition: width 260ms ease;`}
                ></div>
              </div>
            </div>

            <a
              href=${`/trick/${nextTrick.id}`}
              class="nb-btn nb-btn-ink nb-btn-sm nb-btn-pill shrink-0"
              @click=${(e: Event) => {
                e.preventDefault();
                soundEngine.playPop();
                router.navigate({ view: 'trick', id: nextTrick.id });
              }}
            >
              ${studiedTotal < ALL_TRICKS.length
                ? `Next: #${String(nextTrick.number).padStart(2, '0')} ${nextTrick.title} →`
                : 'Revisit #01 →'}
            </a>
          </section>

          <!-- Bookmarks -->
          <section class="mb-10">
            <h2 class="ww-display text-2xl font-bold mb-3.5">★ Saved Tricks (${bookmarks.length})</h2>
            ${bookmarks.length === 0
              ? html`
                  <div class="nb-card-sm p-4 text-sm" style="color: var(--nb-muted);">
                    No saved tricks yet — click <strong style="color: var(--nb-ink);">☆</strong> on any trick workbench to pin it here for quick reference.
                  </div>
                `
              : html`
                  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    ${bookmarks.map((t) => {
                      const palette = BADGE_PALETTE[t.badge];
                      return html`
                        <a
                          href=${`/trick/${t.id}`}
                          class="nb-card-interactive p-4 flex flex-col gap-1.5"
                          @click=${(e: Event) => {
                            e.preventDefault();
                            router.navigate({ view: 'trick', id: t.id });
                          }}
                        >
                          <div class="flex items-center justify-between">
                            <span class="font-mono text-xs font-semibold" style="color: var(--nb-muted);">#${String(t.number).padStart(2, '0')}</span>
                            <span
                              class="nb-badge"
                              style=${`background:${palette.softBg}; color:${palette.softText}; border-color: transparent;`}
                            >
                              ${t.badge}
                            </span>
                          </div>
                          <div class="font-bold text-base">${t.title}</div>
                          <div class="text-xs" style="color: var(--nb-muted);">${renderRichText(t.subtitle)}</div>
                        </a>
                      `;
                    })}
                  </div>
                `}
          </section>

          <!-- Reusable Copy-Ready Snippets -->
          <section>
            <h2 class="ww-display text-2xl font-bold mb-4">Copy-Ready Helper Snippets</h2>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
              ${SNIPPETS.map(
                (s) => html`
                  <article class="nb-card overflow-hidden flex flex-col">
                    <div
                      class="px-4 py-3 border-b flex items-center justify-between gap-2"
                      style="background: var(--nb-surface-alt); border-color: var(--nb-border);"
                    >
                      <div class="flex items-center gap-2 min-w-0">
                        <span class="nb-badge nb-badge-cyan shrink-0">${s.badge}</span>
                        <h3 class="font-bold text-sm m-0 truncate">${s.title}</h3>
                      </div>
                      <button
                        type="button"
                        class="nb-btn nb-btn-sm nb-btn-pill shrink-0"
                        @click=${async () => {
                          try {
                            await navigator.clipboard.writeText(s.code);
                            copiedId = s.id;
                            soundEngine.playSuccess();
                            paint();
                            window.setTimeout(() => {
                              copiedId = null;
                              paint();
                            }, 1500);
                          } catch {}
                        }}
                      >
                        ${copiedId === s.id ? '✓ Copied!' : 'Copy'}
                      </button>
                    </div>
                    <p class="px-4 pt-3 pb-2.5 text-xs m-0" style="color: var(--nb-muted);">${s.description}</p>
                    <pre class="m-0 p-4 bg-[#0c0c0f] text-[#fafafa] font-mono text-xs overflow-x-auto flex-1">${s.code}</pre>
                  </article>
                `,
              )}
            </div>
          </section>
        </div>
      `,
      container,
    );
  };

  const unsub = progressStore.subscribe(paint);
  paint();
  return () => unsub();
}
