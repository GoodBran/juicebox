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
        <div class="nb-shell py-6 sm:py-8">
          <div
            class="nb-card nb-on-bright px-6 py-5 mb-7 flex flex-wrap items-center justify-between gap-4"
            style=${`background:${track.accent}; color:${track.accentText};`}
          >
            <div class="flex flex-wrap items-center gap-3">
              <span class="nb-badge" style="background:#111; color:#fff;">TRACK ${track.number}</span>
              <h1 class="text-2xl sm:text-3xl font-bold tracking-tight m-0">${track.title}</h1>
            </div>

            <div class="flex items-center gap-4">
              <div class="flex items-center gap-2">
                <div class="w-28 h-3 border-2 border-black bg-white">
                  <div class="h-full bg-[#111]" style=${`width:${pct}%;`}></div>
                </div>
                <span class="font-mono text-xs font-bold">${doneCount}/${tricks.length}</span>
              </div>
              ${tricks[0]
                ? html`
                    <a
                      href=${`/trick/${tricks[0].id}`}
                      class="nb-btn nb-btn-ink nb-btn-sm"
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
                  <div class="px-3.5 py-3 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                      <span
                        class="font-mono text-xs font-bold px-1.5 py-0.5 border-2 border-black shrink-0"
                        style=${`background:${track.accent}; color:${track.accentText};`}
                      >
                        ${String(t.number).padStart(2, '0')}
                      </span>
                      <h2 class="text-sm font-bold m-0 leading-snug">${t.title}</h2>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      ${saved ? html`<span class="font-mono text-xs font-bold" title="Saved">★</span>` : ''}
                      ${studied
                        ? html`<span class="font-mono text-xs font-bold px-1.5 py-0.5 border-2 border-black bg-[#00E676] text-[#111]" title="Practiced">✓</span>`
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
