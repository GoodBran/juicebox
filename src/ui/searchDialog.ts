import { html, render } from 'lit-html';
import { BADGE_PALETTE, type TrickDefinition } from '../core/types';
import { router } from '../core/router';
import { soundEngine } from '../core/sound';
import { renderRichText } from './richText';

const ARCADE_ITEMS = [
  { id: 'curve', title: 'Match That Curve!', subtitle: 'Bézier timing matching game' },
  { id: 'pathstepper', title: 'PathStepper Studio', subtitle: 'SVG <path> command & arc inspector' },
  { id: 'spring-baker', title: 'Spring → CSS linear() Baker', subtitle: 'Generate @supports spring tokens' },
  { id: 'chaos-lab', title: 'Particle Chaos Lab', subtitle: 'Mix bursts, wands, rockets & fountains' },
  { id: 'swoop-builder', title: 'Figma Swoop Builder', subtitle: 'Interactive Bézier SVG divider studio' },
];

export interface SearchDialogHandle {
  open(): void;
  close(): void;
}

/**
 * Native modal <dialog> search palette conforming to modern-web-guidance `dialog`:
 * - Uses native showModal() (no role="dialog", aria-modal, manual focus trap, or Esc handler)
 * - Uses closedby="any" + pointer-bounds light-dismiss fallback when unsupported
 */
export function mountSearchDialog(
  parent: HTMLElement,
  getTricks: () => TrickDefinition[],
): SearchDialogHandle {
  const dialog = document.createElement('dialog');
  dialog.className = 'nb-dialog';
  dialog.setAttribute('aria-labelledby', 'quick-search-title');
  dialog.setAttribute('closedby', 'any');
  parent.appendChild(dialog);

  // Pointer-bounds light-dismiss fallback when `closedby` is unsupported (e.g. Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    });
  }

  let query = '';

  function renderDialog(): void {
    const q = query.trim().toLowerCase();
    const tricks = getTricks().filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q)),
    );
    const tools = ARCADE_ITEMS.filter(
      (a) => !q || a.title.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q),
    );

    render(
      html`
        <div
          class="flex items-center justify-between px-5 py-3.5 border-b"
          style="background: var(--ww-hero-bg); border-color: var(--nb-border);"
        >
          <h1 id="quick-search-title" class="ww-display text-lg font-bold m-0">
            Quick Jump <span class="font-mono text-xs font-normal opacity-70 ml-1">34 tricks &amp; 5 tools</span>
          </h1>
          <form method="dialog">
            <button
              type="submit"
              class="nb-btn nb-btn-sm nb-btn-pill"
              aria-label="Close search"
            >
              ✕ ESC
            </button>
          </form>
        </div>

        <div class="p-4 border-b" style="border-color: var(--nb-border);">
          <input
            type="search"
            class="nb-input"
            placeholder="Search tricks, CSS props, SVG, springs, boops..."
            aria-label="Search animation tricks"
            autofocus
            .value=${query}
            @input=${(e: Event) => {
              query = (e.target as HTMLInputElement).value;
              renderDialog();
            }}
          />
        </div>

        <div class="p-4 overflow-y-auto flex flex-col gap-4" style="max-height: 56svh;">
          ${tools.length > 0
            ? html`
                <div>
                  <div class="text-xs font-mono font-bold uppercase mb-2" style="color: var(--nb-muted);">
                    Interactive Arcade Tools
                  </div>
                  <div class="flex flex-col gap-2">
                    ${tools.map(
                      (a) => html`
                        <button
                          type="button"
                          class="nb-card-sm px-3 py-2 text-left flex items-center justify-between gap-2 cursor-pointer"
                          @click=${() => {
                            soundEngine.playPop();
                            dialog.close();
                            router.navigate({ view: 'arcade', tool: a.id });
                          }}
                        >
                          <div>
                            <div class="font-bold text-sm">${a.title}</div>
                            <div class="text-xs" style="color: var(--nb-muted);">${a.subtitle}</div>
                          </div>
                          <span class="nb-badge nb-badge-pink">TOOL</span>
                        </button>
                      `,
                    )}
                  </div>
                </div>
              `
            : ''}

          <div>
            <div class="text-xs font-mono font-bold uppercase mb-2" style="color: var(--nb-muted);">
              Tricks (${tricks.length})
            </div>
            ${tricks.length === 0
              ? html`<p class="text-sm font-mono m-0">No matching tricks for “${query}”.</p>`
              : html`
                  <div class="flex flex-col gap-2">
                    ${tricks.map((t) => {
                      const palette = BADGE_PALETTE[t.badge];
                      return html`
                        <button
                          type="button"
                          class="nb-card-sm px-3 py-2 text-left flex items-center justify-between gap-3 cursor-pointer"
                          @click=${() => {
                            soundEngine.playClick(true);
                            dialog.close();
                            router.navigate({ view: 'trick', id: t.id });
                          }}
                        >
                          <div class="min-w-0">
                            <div class="font-bold text-sm truncate">
                              #${String(t.number).padStart(2, '0')} ${t.title}
                            </div>
                            <div class="text-xs truncate" style="color: var(--nb-muted);">
                              ${renderRichText(t.subtitle)}
                            </div>
                          </div>
                          <span
                            class="nb-badge shrink-0"
                            style=${`background: ${palette.softBg}; color: ${palette.softText}; border-color: transparent;`}
                          >
                            ${t.badge}
                          </span>
                        </button>
                      `;
                    })}
                  </div>
                `}
          </div>
        </div>
      `,
      dialog,
    );
  }

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });

  // Global Cmd+K / Ctrl+K shortcut
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog.open) dialog.close();
      else {
        query = '';
        renderDialog();
        dialog.showModal();
        const input = dialog.querySelector<HTMLInputElement>('input[type="search"]');
        input?.focus();
      }
    }
  });

  return {
    open() {
      query = '';
      renderDialog();
      if (!dialog.open) dialog.showModal();
      const input = dialog.querySelector<HTMLInputElement>('input[type="search"]');
      input?.focus();
    },
    close() {
      if (dialog.open) dialog.close();
    },
  };
}
