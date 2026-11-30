import { html, render } from 'lit-html';
import { ALL_TRICKS } from '../tricks/registry';
import { TRACKS, type TrackId } from '../core/types';
import { progressStore } from '../core/progress';
import { soundEngine } from '../core/sound';
import { router } from '../core/router';
import { convertPolarToCartesian, normalize, random, range, sample } from '../core/math';
import { renderTrickPreview } from './trickPreview';

type GalleryTab = TrackId | 'arcade' | 'all';

const ARCADE_ITEMS = [
  { id: 'curve', title: 'Match That Curve!', color: 'var(--nb-yellow)' },
  { id: 'pathstepper', title: 'PathStepper Studio', color: 'var(--nb-cyan)' },
  { id: 'spring-baker', title: 'Spring → linear() Baker', color: 'var(--nb-mint)' },
  { id: 'chaos-lab', title: 'Particle Chaos Lab', color: 'var(--nb-pink)' },
  { id: 'swoop-builder', title: 'Figma Swoop Builder', color: 'var(--nb-violet)' },
];

export function mountHomeView(container: HTMLElement): () => void {
  let activeTab: GalleryTab = 'particles';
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
      btn.animate([{ backgroundColor: '#00E676' }, { backgroundColor: '#FF3D8B' }], { duration: 280 });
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
      border-radius: 50%; border: 8px solid #FFE500; pointer-events: none; z-index: 5;
    `;
    stage.appendChild(ring);
    const ra = ring.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0.3)', opacity: 1, borderWidth: '10px' },
        { transform: `translate(-50%,-50%) scale(${normalize(heroChaos, 0, 100, 1.8, 3.0)})`, opacity: 0, borderWidth: '1px' },
      ],
      { duration: 500, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    );
    ra.onfinish = () => ring.remove();

    const n = Math.round(normalize(heroChaos, 0, 100, 10, 36));
    const maxR = normalize(heroChaos, 0, 100, 70, 150);
    range(n).forEach((i) => {
      const angle = normalize(i, 0, n, 0, 360) + random(-14, 14);
      const { x, y } = convertPolarToCartesian(angle, random(maxR * 0.45, maxR));
      const p = document.createElement('span');
      const isStar = Math.random() > 0.65;
      const sz = random(8, 15);
      if (isStar) {
        p.textContent = sample(['★', '✦']);
        p.style.cssText = `position:absolute;left:50%;top:50%;font-size:${sz + 5}px;color:#FFE500;text-shadow:2px 2px 0 #111;pointer-events:none;z-index:20;`;
      } else {
        p.style.cssText = `position:absolute;left:50%;top:50%;width:${sz}px;height:${sz}px;border-radius:${Math.random() > 0.4 ? '50%' : '2px'};border:2px solid #111;background:${sample(['#FFE500', '#00E5FF', '#FF3D8B', '#00E676'])};pointer-events:none;z-index:20;`;
      }
      stage.appendChild(p);
      const anim = p.animate(
        [
          { transform: 'translate(-50%,-50%) scale(0.3) rotate(0deg)', filter: 'hue-rotate(0deg)', opacity: 1 },
          {
            transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(1.1) rotate(${random(-220, 220)}deg)`,
            filter: `hue-rotate(${normalize(heroChaos, 0, 100, 40, 180)}deg)`,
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
    const visibleTricks =
      activeTab === 'all'
        ? ALL_TRICKS
        : activeTab === 'arcade'
          ? []
          : ALL_TRICKS.filter((t) => t.track === activeTab);

    const tabs: Array<{ id: GalleryTab; label: string; count: number; color: string }> = [
      { id: 'particles', label: '01 Particles', count: 12, color: 'var(--nb-yellow)' },
      { id: 'svg', label: '02 SVG & Springs', count: 12, color: 'var(--nb-cyan)' },
      { id: 'design', label: '03 Design & Sound', count: 10, color: 'var(--nb-pink)' },
      { id: 'arcade', label: 'Arcade Tools', count: 5, color: 'var(--nb-mint)' },
      { id: 'all', label: 'All Tricks', count: ALL_TRICKS.length, color: 'var(--nb-surface-alt)' },
    ];

    render(
      html`
        <div class="nb-shell py-6 sm:py-8">
          <!-- COMPACT VISUAL HERO -->
          <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10 items-stretch">
            <div
              class="lg:col-span-7 nb-card nb-on-bright p-6 sm:p-8 flex flex-col justify-between gap-6"
              style="background: var(--nb-yellow); color: #111111;"
            >
              <div>
                <h1 class="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.03] m-0 mb-3">
                  PLAY WITH 34<br />ANIMATION TRICKS.
                </h1>
                <p class="text-base sm:text-lg font-medium m-0" style="color: #232638;">
                  Click any preview below to tweak live physics, scrub 0.2× slow-mo, and remix the code.
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-3">
                <a
                  href="/trick/particle-lifecycle"
                  class="nb-btn nb-btn-ink px-5 py-2.5"
                  @click=${(e: Event) => {
                    e.preventDefault();
                    soundEngine.playPop();
                    router.navigate({ view: 'trick', id: 'particle-lifecycle' });
                  }}
                >
                  Start #01 →
                </a>
                <a
                  href="/arcade/curve"
                  class="nb-btn px-5 py-2.5"
                  style="background:#fff; color:#111;"
                  @click=${(e: Event) => {
                    e.preventDefault();
                    soundEngine.playClick(true);
                    router.navigate({ view: 'arcade', tool: 'curve' });
                  }}
                >
                  🎮 Arcade
                </a>
                <span class="font-mono text-xs font-bold ml-auto px-2.5 py-1 border-2 border-black bg-white text-black">
                  ${totalStudied} / ${ALL_TRICKS.length} DONE
                </span>
              </div>
            </div>

            <!-- LIVE HERO TOY -->
            <div class="lg:col-span-5 nb-card overflow-hidden flex flex-col">
              <div
                class="nb-stage flex-1 border-0 shadow-none relative"
                style="min-height: 215px;"
                data-hero-stage
              >
                <button
                  type="button"
                  class="nb-btn nb-btn-pink text-lg px-6 py-3.5 relative z-10 overflow-visible"
                  @click=${(e: Event) => fireHeroBurst(e.currentTarget as HTMLElement)}
                >
                  <span class="inline-block text-xl" data-hero-heart>♥</span>
                  <span>Smash Like!</span>
                  <span class="nb-badge nb-badge-yellow" data-hero-count>${heroLikes}</span>
                </button>
              </div>
              <div
                class="px-4 py-2.5 border-t-3 flex items-center gap-3"
                style="background: var(--nb-surface); border-color: var(--nb-border);"
              >
                <label class="font-mono text-xs font-bold uppercase shrink-0" for="hero-chaos">
                  Chaos ${heroChaos}%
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

          <!-- SINGLE FOCUSED VISUAL GALLERY -->
          <section aria-label="Animation gallery">
            <div class="flex flex-wrap items-center gap-2.5 mb-6" role="tablist" aria-label="Filter gallery">
              ${tabs.map(
                (tab) => html`
                  <button
                    type="button"
                    role="tab"
                    aria-selected=${String(activeTab === tab.id)}
                    class="nb-btn nb-btn-sm"
                    style=${activeTab === tab.id
                      ? `background:${tab.color}; color:${tab.id === 'design' ? '#ffffff' : '#111111'};`
                      : ''}
                    @click=${() => {
                      activeTab = tab.id;
                      soundEngine.playClick(true);
                      paint();
                    }}
                  >
                    <span>${tab.label}</span>
                    <span class="font-mono text-[11px] opacity-75">(${tab.count})</span>
                  </button>
                `,
              )}
            </div>

            ${activeTab === 'arcade'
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
                            <h2 class="text-base font-bold m-0 truncate">${item.title}</h2>
                            <span
                              class="nb-badge shrink-0"
                              style=${`background:${item.color}; color:#111111;`}
                            >
                              OPEN ↗
                            </span>
                          </div>
                        </a>
                      `,
                    )}
                  </div>
                `
              : html`
                  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    ${visibleTricks.map((t, i) => {
                      const tr = TRACKS.find((x) => x.id === t.track)!;
                      const done = progressStore.isStudied(t.id);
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
                          <div class="px-3.5 py-3 flex items-center justify-between gap-2">
                            <div class="flex items-center gap-2 min-w-0">
                              <span
                                class="font-mono text-xs font-bold px-1.5 py-0.5 border-2 border-black shrink-0"
                                style=${`background:${tr.accent}; color:${tr.accentText};`}
                              >
                                ${String(t.number).padStart(2, '0')}
                              </span>
                              <h2 class="text-sm font-bold m-0 leading-snug">${t.title}</h2>
                            </div>
                            ${done
                              ? html`<span class="font-mono text-xs font-bold px-1.5 py-0.5 border-2 border-black bg-[#00E676] text-[#111] shrink-0" title="Practiced">✓</span>`
                              : ''}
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
