import { html, render } from 'lit-html';
import { TRACKS, type TrackId } from '../core/types';
import { getTricksByTrack } from '../tricks/registry';
import { progressStore } from '../core/progress';
import { soundEngine } from '../core/sound';
import { router } from '../core/router';
import { renderTrickPreview } from './trickPreview';

export function mountTrackView(container: HTMLElement, trackId: TrackId): () => void {
  const track = TRACKS.find((t) => t.id === trackId)!;
  const tricks = getTricksByTrack(trackId);

  const paint = () => {
    const doneCount = tricks.filter((t) => progressStore.isStudied(t.id)).length;
    const pct = Math.round((doneCount / Math.max(1, tricks.length)) * 100);

    render(
      html`
        <div class="nb-shell py-7 sm:py-9">
          <div class="ww-hero-card px-6 py-6 mb-8 flex flex-wrap items-center justify-between gap-5">
            <div class="flex flex-col gap-1.5">
              <div class="flex flex-wrap items-center gap-2.5">
                <span
                  class="nb-badge"
                  style=${`background:${track.softBg}; color:${track.softText}; border-color: transparent;`}
                >
                  Track ${track.number}
                </span>
                <span class="font-mono text-xs" style="color: var(--nb-muted);">${tricks.length} interactive tricks</span>
              </div>
              <h1 class="ww-display text-3xl sm:text-4xl font-bold tracking-tight m-0">${track.title}</h1>
              <p class="text-sm m-0" style="color: var(--nb-muted);">${track.tagline}</p>
            </div>

            <div class="flex items-center gap-4">
              <div class="flex items-center gap-2.5">
                <div
                  class="w-28 h-2.5 rounded-full overflow-hidden"
                  style="background: var(--nb-surface-alt);"
                >
                  <div
                    class="h-full rounded-full"
                    style=${`width:${pct}%; background:${track.accent}; transition: width 260ms ease;`}
                  ></div>
                </div>
                <span class="font-mono text-xs font-semibold" style="color: var(--nb-muted);">${doneCount}/${tricks.length}</span>
              </div>
              ${tricks[0]
                ? html`
                    <a
                      href=${`/trick/${tricks[0].id}`}
                      class="nb-btn nb-btn-ink nb-btn-sm nb-btn-pill"
                      @click=${(e: Event) => {
                        e.preventDefault();
                        soundEngine.playPop();
                        router.navigate({ view: 'trick', id: tricks[0].id });
                      }}
                    >
                      Start →
                    </a>
                  `
                : ''}
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            ${tricks.map((t, i) => {
              const studied = progressStore.isStudied(t.id);
              const saved = progressStore.isBookmarked(t.id);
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
                  <div class="px-4 py-3.5 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span
                        class="font-mono text-xs font-semibold px-2 py-0.5 rounded-lg shrink-0"
                        style=${`background:${track.softBg}; color:${track.softText};`}
                      >
                        ${String(t.number).padStart(2, '0')}
                      </span>
                      <h2 class="text-sm font-semibold m-0 leading-snug truncate">${t.title}</h2>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      ${saved ? html`<span class="text-xs" style="color: var(--nb-yellow);" title="Saved">★</span>` : ''}
                      ${studied
                        ? html`<span class="font-mono text-xs font-bold px-2 py-0.5 rounded-full" style="background: var(--ww-emerald-soft); color: var(--ww-emerald-ink);" title="Practiced">✓</span>`
                        : ''}
                    </div>
                  </div>
                </a>
              `;
            })}
          </div>
        </div>
      `,
      container,
    );
  };

  const unsub = progressStore.subscribe(paint);
  paint();
  return () => unsub();
}
