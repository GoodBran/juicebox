import { html, render } from 'lit-html';
import { ALL_TRICKS } from '../tricks/registry';
import { BADGE_PALETTE } from '../core/types';
import { progressStore } from '../core/progress';
import { soundEngine } from '../core/sound';
import { router } from '../core/router';
import { convertPolarToCartesian, normalize, random, range, sample } from '../core/math';
import { renderTrickPreview } from './trickPreview';
import { renderRichText } from './richText';

type GalleryView = 'all' | 'saved' | 'arcade';

const ARCADE_ITEMS = [
  { id: 'curve', title: 'Match That Curve!', subtitle: 'Bézier timing matching game', softBg: 'var(--ww-amber-soft)', softText: 'var(--ww-amber-ink)' },
  { id: 'pathstepper', title: 'PathStepper Studio', subtitle: 'SVG <path> & arc step inspector', softBg: 'var(--ww-sky-soft)', softText: 'var(--ww-sky-ink)' },
  { id: 'spring-baker', title: 'Spring → linear() Baker', subtitle: 'Bake physics into CSS tokens', softBg: 'var(--ww-emerald-soft)', softText: 'var(--ww-emerald-ink)' },
  { id: 'chaos-lab', title: 'Particle Chaos Lab', subtitle: 'Mix bursts, wands & rockets', softBg: 'var(--ww-coral-soft)', softText: 'var(--ww-coral-ink)' },
  { id: 'swoop-builder', title: 'Figma Swoop Builder', subtitle: 'Interactive Bézier SVG divider studio', softBg: 'var(--ww-violet-soft)', softText: 'var(--ww-violet-ink)' },
];

export function mountHomeView(container: HTMLElement): () => void {
  let activeView: GalleryView = 'all';
  let filterQuery = '';
  let heroChaos = 60;
  let heroLikes = 99;

  function fireHeroBurst(btn: HTMLElement): void {
    const stage = container.querySelector<HTMLElement>('[data-hero-stage]');
    if (!stage) return;
    heroLikes++;
    const countEl = btn.querySelector<HTMLElement>('[data-hero-count]');
    if (countEl) countEl.textContent = String(heroLikes);

    soundEngine.playBurst(normalize(heroChaos, 0, 100, 0.85, 1.35));
    if (progressStore.isReducedMotionSim()) {
      btn.animate([{ opacity: 0.72 }, { opacity: 1 }], { duration: 260 });
      return;
    }

    const heart = btn.querySelector<HTMLElement>('[data-hero-heart]');
    heart?.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(0.68)', offset: 0.24 },
        { transform: 'scale(1.42)', offset: 0.56 },
        { transform: 'scale(1)' },
      ],
      { duration: 480, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
    );

    const ring = document.createElement('span');
    ring.style.cssText = `
      position: absolute; left: 50%; top: 50%; width: 58px; height: 58px;
      border-radius: 50%; border: 6px solid #FBBF24; pointer-events: none; z-index: 5;
    `;
    stage.appendChild(ring);
    const ra = ring.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0.3)', opacity: 0.95, borderWidth: '8px' },
        { transform: `translate(-50%,-50%) scale(${normalize(heroChaos, 0, 100, 1.8, 3.0)})`, opacity: 0, borderWidth: '1px' },
      ],
      { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    );
    ra.onfinish = () => ring.remove();

    const n = Math.round(normalize(heroChaos, 0, 100, 10, 36));
    const maxR = normalize(heroChaos, 0, 100, 70, 150);
    range(n).forEach((i) => {
      const angle = normalize(i, 0, n, 0, 360) + random(-14, 14);
      const { x, y } = convertPolarToCartesian(angle, random(maxR * 0.45, maxR));
      const p = document.createElement('span');
      const isStar = Math.random() > 0.62;
      const sz = random(7, 13);
      if (isStar) {
        p.textContent = sample(['★', '✦']);
        p.style.cssText = `position:absolute;left:50%;top:50%;font-size:${sz + 5}px;color:${sample(['#FBBF24', '#FDA4AF', '#7DD3FC'])};filter:drop-shadow(0 2px 6px rgba(0,0,0,0.35));pointer-events:none;z-index:20;`;
      } else {
        p.style.cssText = `position:absolute;left:50%;top:50%;width:${sz}px;height:${sz}px;border-radius:${Math.random() > 0.3 ? '50%' : '4px'};background:${sample(['#FBBF24', '#38BDF8', '#FB7185', '#34D399', '#C084FC'])};box-shadow:0 2px 8px rgba(0,0,0,0.28);pointer-events:none;z-index:20;`;
      }
      stage.appendChild(p);
      const anim = p.animate(
        [
          { transform: 'translate(-50%,-50%) scale(0.3) rotate(0deg)', filter: 'hue-rotate(0deg)', opacity: 1 },
          {
            transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(1.1) rotate(${random(-220, 220)}deg)`,
            filter: `hue-rotate(${normalize(heroChaos, 0, 100, 30, 140)}deg)`,
            opacity: 0,
          },
        ],
        { duration: random(550, 920), easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      );
      anim.onfinish = () => p.remove();
    });
  }

  const paint = () => {
    const totalStudied = progressStore.getStudiedCount();
    const savedIds = new Set(progressStore.getBookmarks());
    const q = filterQuery.trim().toLowerCase();

    const filteredTricks = ALL_TRICKS.filter((t) => {
      if (activeView === 'saved' && !savedIds.has(t.id)) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        String(t.number).padStart(2, '0').includes(q)
      );
    });

    const nextUnstudied = ALL_TRICKS.find((t) => !progressStore.isStudied(t.id)) ?? ALL_TRICKS[0];

    render(
      html`
        <div class="nb-shell py-7 sm:py-9">
          <!-- WARM WHIMSY HERO -->
          <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10 items-stretch">
            <div class="lg:col-span-7 ww-hero-card p-7 sm:p-9 flex flex-col justify-between gap-7">
              <div>
                <div class="mb-3">
                  <span class="nb-badge nb-badge-pink">✦ Interactive Motion Workbench</span>
                </div>
                <h1 class="ww-display text-4xl sm:text-[3.1rem] font-bold leading-[1.06] m-0 mb-3.5">
                  34 animation tricks,<br />explained &amp; playable.
                </h1>
                <p class="text-base sm:text-[1.05rem] m-0 max-w-xl leading-relaxed" style="color: var(--nb-muted);">
                  Explore the core ideas, math, and browser mechanics behind whimsical web motion — with interactive stages, visual diagrams, 0.2× slow-mo, and live code sandboxes.
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-3">
                <a
                  href=${`/trick/${nextUnstudied.id}`}
                  class="nb-btn nb-btn-ink nb-btn-pill px-5 py-2.5"
                  @click=${(e: Event) => {
                    e.preventDefault();
                    soundEngine.playPop();
                    router.navigate({ view: 'trick', id: nextUnstudied.id });
                  }}
                >
                  ${totalStudied > 0 && totalStudied < ALL_TRICKS.length
                    ? `Continue #${String(nextUnstudied.number).padStart(2, '0')} →`
                    : 'Start #01 →'}
                </a>
                <a
                  href="/arcade/curve"
                  class="nb-btn nb-btn-pill px-5 py-2.5"
                  @click=${(e: Event) => {
                    e.preventDefault();
                    soundEngine.playClick(true);
                    router.navigate({ view: 'arcade', tool: 'curve' });
                  }}
                >
                  🎮 Arcade Studios
                </a>
                <span class="nb-badge ml-auto font-mono">
                  ${totalStudied} / ${ALL_TRICKS.length} done
                </span>
              </div>
            </div>

            <!-- LIVE HERO TOY -->
            <div class="lg:col-span-5 nb-card overflow-hidden flex flex-col">
              <div
                class="nb-stage flex-1 border-0 rounded-none shadow-none relative"
                style="min-height: 225px;"
                data-hero-stage
              >
                <button
                  type="button"
                  class="nb-btn nb-btn-pink nb-btn-pill text-base px-6 py-3 relative z-10 overflow-visible"
                  @click=${(e: Event) => fireHeroBurst(e.currentTarget as HTMLElement)}
                >
                  <span class="inline-block text-lg" data-hero-heart>♥</span>
                  <span>Smash Like!</span>
                  <span
                    class="font-mono text-xs font-bold px-2 py-0.5 rounded-full"
                    style="background: rgba(0, 0, 0, 0.2); color: inherit;"
                    data-hero-count
                  >${heroLikes}</span>
                </button>
              </div>
              <div
                class="px-4 py-3 border-t flex items-center gap-3"
                style="background: var(--nb-surface); border-color: var(--nb-border);"
              >
                <label class="font-mono text-xs font-semibold uppercase shrink-0" style="color: var(--nb-muted);" for="hero-chaos">
                  Chaos <strong style="color: var(--nb-ink);">${heroChaos}%</strong>
                </label>
                <input
                  id="hero-chaos"
                  type="range"
                  class="nb-range"
                  min="0"
                  max="100"
                  step="5"
                  .value=${String(heroChaos)}
                  @input=${(e: Event) => {
                    heroChaos = Number((e.target as HTMLInputElement).value);
                    soundEngine.playTick(0.75 + (heroChaos / 100) * 0.7);
                    paint();
                  }}
                />
              </div>
            </div>
          </section>

          <!-- UNIFIED CATALOG GALLERY (ALL 34 TRICKS TOGETHER) -->
          <section aria-label="Animation tricks gallery">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div class="nb-seg" role="tablist" aria-label="Gallery view">
                <button
                  type="button"
                  role="tab"
                  aria-selected=${String(activeView === 'all')}
                  @click=${() => {
                    activeView = 'all';
                    soundEngine.playClick(true);
                    paint();
                  }}
                >
                  All Tricks (${ALL_TRICKS.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected=${String(activeView === 'saved')}
                  @click=${() => {
                    activeView = 'saved';
                    soundEngine.playClick(true);
                    paint();
                  }}
                >
                  ★ Saved (${savedIds.size})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected=${String(activeView === 'arcade')}
                  @click=${() => {
                    activeView = 'arcade';
                    soundEngine.playClick(true);
                    paint();
                  }}
                >
                  Arcade Tools (${ARCADE_ITEMS.length})
                </button>
              </div>

              ${activeView !== 'arcade'
                ? html`
                    <div class="w-full sm:w-72">
                      <input
                        type="search"
                        class="nb-input text-sm py-2 px-3.5"
                        placeholder="Filter tricks (spring, svg, bezier...)"
                        aria-label="Filter tricks"
                        .value=${filterQuery}
                        @input=${(e: Event) => {
                          filterQuery = (e.target as HTMLInputElement).value;
                          paint();
                        }}
                      />
                    </div>
                  `
                : ''}
            </div>

            ${activeView === 'arcade'
              ? html`
                  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${ARCADE_ITEMS.map(
                      (item, i) => html`
                        <a
                          href=${`/arcade/${item.id}`}
                          class="nb-card-interactive nb-stagger-item overflow-hidden flex flex-col"
                          style=${`--stagger-i:${i};`}
                          @click=${(e: Event) => {
                            e.preventDefault();
                            soundEngine.playPop();
                            router.navigate({ view: 'arcade', tool: item.id });
                          }}
                        >
                          ${renderTrickPreview(`arcade:${item.id}`)}
                          <div class="px-4 py-3.5 flex items-center justify-between gap-2">
                            <div class="min-w-0">
                              <h2 class="text-base font-bold m-0 truncate">${item.title}</h2>
                              <p class="text-xs m-0 mt-0.5 truncate" style="color: var(--nb-muted);">${item.subtitle}</p>
                            </div>
                            <span
                              class="nb-badge shrink-0"
                              style=${`background:${item.softBg}; color:${item.softText}; border-color: transparent;`}
                            >
                              Open ↗
                            </span>
                          </div>
                        </a>
                      `,
                    )}
                  </div>
                `
              : filteredTricks.length === 0
                ? html`
                    <div class="nb-card p-8 text-center flex flex-col items-center gap-3">
                      <p class="text-sm m-0" style="color: var(--nb-muted);">
                        ${activeView === 'saved' && savedIds.size === 0
                          ? 'No saved tricks yet — click ☆ on any trick page to bookmark it here.'
                          : `No tricks match “${filterQuery}”.`}
                      </p>
                      ${filterQuery
                        ? html`
                            <button
                              type="button"
                              class="nb-btn nb-btn-sm nb-btn-pill"
                              @click=${() => {
                                filterQuery = '';
                                paint();
                              }}
                            >
                              Clear filter
                            </button>
                          `
                        : ''}
                    </div>
                  `
                : html`
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      ${filteredTricks.map((t, i) => {
                        const palette = BADGE_PALETTE[t.badge];
                        const done = progressStore.isStudied(t.id);
                        const saved = savedIds.has(t.id);
                        return html`
                          <a
                            href=${`/trick/${t.id}`}
                            class="nb-card-interactive nb-stagger-item overflow-hidden flex flex-col"
                            style=${`--stagger-i:${i};`}
                            @click=${(e: Event) => {
                              e.preventDefault();
                              soundEngine.playClick(true);
                              router.navigate({ view: 'trick', id: t.id });
                            }}
                          >
                            ${renderTrickPreview(t.id)}
                            <div class="px-4 py-3.5 flex flex-col gap-1.5 flex-1 justify-between">
                              <div class="flex items-center justify-between gap-2">
                                <div class="flex items-center gap-2 min-w-0">
                                  <span
                                    class="font-mono text-xs font-semibold px-2 py-0.5 rounded-lg shrink-0"
                                    style=${`background:${palette.softBg}; color:${palette.softText};`}
                                  >
                                    ${String(t.number).padStart(2, '0')}
                                  </span>
                                  <h2 class="text-sm font-semibold m-0 leading-snug truncate">${t.title}</h2>
                                </div>
                                <div class="flex items-center gap-1 shrink-0">
                                  ${saved
                                    ? html`<span class="text-xs" style="color: var(--nb-yellow);" title="Saved">★</span>`
                                    : ''}
                                  ${done
                                    ? html`<span class="font-mono text-xs font-bold px-2 py-0.5 rounded-full" style="background: var(--ww-emerald-soft); color: var(--ww-emerald-ink);" title="Practiced">✓</span>`
                                    : ''}
                                </div>
                              </div>
                              <p class="text-xs m-0 line-clamp-2 leading-relaxed" style="color: var(--nb-muted);">
                                ${renderRichText(t.subtitle)}
                              </p>
                            </div>
                          </a>
                        `;
                      })}
                    </div>
                  `}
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
