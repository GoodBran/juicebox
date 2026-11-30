import { html, render } from 'lit-html';
import {
  BADGE_PALETTE,
  getDefaultParams,
  type ControlSpec,
  type ControlValues,
  type StageContext,
  type StageState,
  type TrickDefinition,
} from '../core/types';
import { HOW_IT_WORKS } from '../tricks/howItWorks';
import { soundEngine } from '../core/sound';
import { progressStore } from '../core/progress';
import { buildSandboxSrcdoc } from '../core/sandbox';
import { getRenderedScheme, subscribeTheme } from '../core/theme';
import { mountCodeMirrorEditor, type CodeMirrorController, type CodeTab } from './codeEditor';
import { renderTrickIllustration } from './trickIllustrations';
import { renderRichText } from './richText';
import { router } from '../core/router';

interface ConsoleEntry {
  level: 'log' | 'warn' | 'error';
  text: string;
}

export function mountTrickWorkbench(opts: {
  container: HTMLElement;
  trick: TrickDefinition;
  prevTrick?: TrickDefinition;
  nextTrick?: TrickDefinition;
}): () => void {
  const { container, trick, prevTrick, nextTrick } = opts;
  const badgePalette = BADGE_PALETTE[trick.badge];
  const guide = HOW_IT_WORKS[trick.id];

  let params: ControlValues = getDefaultParams(trick.controls);
  let timeScale = 1;
  let mode: 'trick' | 'naive' = 'trick';
  let paused = false;
  let activeCodeTab: CodeTab = trick.code.js.trim() ? 'js' : 'css';
  let copiedToast = false;
  let metrics: Array<{ label: string; value: string }> = [];
  let consoleEntries: ConsoleEntry[] = [];
  const channelId = `sb-${trick.id}-${Math.random().toString(36).slice(2, 8)}`;

  const stageCleanups: Array<() => void> = [];
  const actionHandlers = new Map<string, () => void>();
  const updateHandlers: Array<(s: StageState) => void> = [];

  let editor: CodeMirrorController | null = null;
  let sandboxTimer: number | null = null;

  const docs: Record<CodeTab, string> = {
    html: trick.code.html,
    css: trick.code.css,
    js: trick.code.js,
    react: trick.code.react ?? '',
  };

  function getStageState(): StageState {
    const sysReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return {
      params: { ...params },
      timeScale,
      mode,
      reducedMotion: progressStore.isReducedMotionSim() || Boolean(sysReduced),
      paused,
    };
  }

  function notifyStageUpdate(): void {
    const st = getStageState();
    for (const h of updateHandlers) h(st);
  }

  function refreshSandboxPreview(): void {
    const iframe = container.querySelector<HTMLIFrameElement>('[data-sandbox-frame]');
    if (!iframe) return;
    consoleEntries = [];
    renderConsole();
    iframe.srcdoc = buildSandboxSrcdoc(
      { html: docs.html, css: docs.css, js: docs.js },
      { dark: getRenderedScheme() === 'dark', channelId },
    );
  }

  function scheduleSandboxPreview(): void {
    if (sandboxTimer !== null) window.clearTimeout(sandboxTimer);
    sandboxTimer = window.setTimeout(() => {
      sandboxTimer = null;
      refreshSandboxPreview();
    }, 320);
  }

  function renderMetrics(): void {
    const host = container.querySelector<HTMLElement>('[data-metrics-host]');
    if (!host) return;
    render(
      html`${metrics.map(
        (m) =>
          html`<span
            class="nb-badge"
            style="background: var(--nb-surface); color: var(--nb-ink); text-transform: none;"
          >
            <span style="opacity: 0.65; text-transform: uppercase;">${m.label}:</span>
            <strong>${m.value}</strong>
          </span>`,
      )}`,
      host,
    );
  }

  function renderConsole(): void {
    const host = container.querySelector<HTMLElement>('[data-console-host]');
    if (!host) return;
    render(
      consoleEntries.length === 0
        ? html`<span style="opacity: 0.55;">Console</span>`
        : html`${consoleEntries.map(
            (e) => html`
              <div
                style="color: ${e.level === 'error'
                  ? '#FB7185'
                  : e.level === 'warn'
                    ? '#FBBF24'
                    : '#34D399'};"
              >
                [${e.level}] ${e.text}
              </div>
            `,
          )}`,
      host,
    );
  }

  function renderControl(c: ControlSpec) {
    if (c.type === 'range') {
      const val = Number(params[c.key] ?? c.defaultValue);
      return html`
        <label class="flex flex-col gap-1.5">
          <span class="flex items-center justify-between text-xs font-bold uppercase tracking-wide font-mono">
            <span>${c.label}</span>
            <span class="nb-badge nb-badge-yellow" data-val-for=${c.key}>
              ${val}${c.unit ?? ''}
            </span>
          </span>
          <input
            type="range"
            class="nb-range"
            min=${c.min}
            max=${c.max}
            step=${c.step}
            .value=${String(val)}
            @input=${(e: Event) => {
              const next = parseFloat((e.target as HTMLInputElement).value);
              params[c.key] = next;
              const badge = container.querySelector(`[data-val-for="${c.key}"]`);
              if (badge) badge.textContent = `${next}${c.unit ?? ''}`;
              notifyStageUpdate();
            }}
          />
        </label>
      `;
    }
    if (c.type === 'toggle') {
      const checked = Boolean(params[c.key] ?? c.defaultValue);
      return html`
        <label class="flex items-center justify-between gap-3 py-1 cursor-pointer select-none">
          <span class="text-xs font-bold uppercase tracking-wide font-mono">${c.label}</span>
          <input
            type="checkbox"
            class="w-5 h-5 cursor-pointer"
            .checked=${checked}
            @change=${(e: Event) => {
              const next = (e.target as HTMLInputElement).checked;
              params[c.key] = next;
              soundEngine.playSwitch(next);
              notifyStageUpdate();
            }}
          />
        </label>
      `;
    }
    if (c.type === 'select') {
      const val = String(params[c.key] ?? c.defaultValue);
      return html`
        <label class="flex flex-col gap-1.5">
          <span class="text-xs font-bold uppercase tracking-wide font-mono">${c.label}</span>
          <select
            class="nb-select"
            .value=${val}
            @change=${(e: Event) => {
              params[c.key] = (e.target as HTMLSelectElement).value;
              soundEngine.playClick(true);
              notifyStageUpdate();
            }}
          >
            ${c.options.map(
              (o) => html`<option value=${o.value} ?selected=${o.value === val}>${o.label}</option>`,
            )}
          </select>
        </label>
      `;
    }
    return html`
      <button
        type="button"
        class="nb-btn nb-btn-yellow w-full"
        @click=${() => {
          soundEngine.playClick(true);
          actionHandlers.get(c.key)?.();
        }}
      >
        ${c.label}
      </button>
    `;
  }

  function renderChrome(): void {
    const studied = progressStore.isStudied(trick.id);
    const bookmarked = progressStore.isBookmarked(trick.id);
    const reducedSim = progressStore.isReducedMotionSim();

    const headerHost = container.querySelector<HTMLElement>('[data-wb-header]');
    if (headerHost) {
      render(
        html`
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2.5 min-w-0">
              <a
                href="/"
                class="nb-badge shrink-0 hover:opacity-85 transition-opacity"
                style="background: var(--nb-surface-alt); color: var(--nb-ink);"
                @click=${(e: Event) => {
                  e.preventDefault();
                  soundEngine.playClick(true);
                  router.navigate({ view: 'home' });
                }}
              >
                ← All Tricks
              </a>
              <span
                class="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full shrink-0"
                style=${`background: ${badgePalette.softBg}; color: ${badgePalette.softText};`}
              >
                #${String(trick.number).padStart(2, '0')} · ${trick.badge}
              </span>
              <h1 class="ww-display text-2xl sm:text-3xl font-bold tracking-tight m-0 truncate">
                ${trick.title}
              </h1>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <a
                href="#how-it-works"
                class="nb-btn nb-btn-sm nb-btn-pill hidden sm:inline-flex"
                @click=${(e: Event) => {
                  e.preventDefault();
                  container.querySelector('#how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                How It Works ↓
              </a>
              <a
                href="#code-sandbox"
                class="nb-btn nb-btn-sm nb-btn-pill hidden sm:inline-flex"
                @click=${(e: Event) => {
                  e.preventDefault();
                  container.querySelector('#code-sandbox')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Code ↓
              </a>
              <button
                type="button"
                class=${`nb-btn nb-btn-sm nb-btn-pill ${studied ? 'nb-btn-mint' : ''}`}
                aria-pressed=${String(studied)}
                @click=${() => {
                  const next = progressStore.toggleStudied(trick.id);
                  if (next) soundEngine.playSuccess();
                  else soundEngine.playClick();
                  renderChrome();
                }}
              >
                ${studied ? '✓ Done' : '○ Done'}
              </button>
              <button
                type="button"
                class=${`nb-btn nb-btn-sm nb-btn-pill ${bookmarked ? 'nb-btn-yellow' : ''}`}
                aria-pressed=${String(bookmarked)}
                aria-label=${bookmarked ? 'Remove bookmark' : 'Bookmark trick'}
                title=${bookmarked ? 'Saved' : 'Save trick'}
                @click=${() => {
                  progressStore.toggleBookmark(trick.id);
                  soundEngine.playPop();
                  renderChrome();
                }}
              >
                ${bookmarked ? '★' : '☆'}
              </button>
            </div>
          </div>
          <p class="text-sm sm:text-base m-0 mt-2 max-w-3xl" style="color: var(--nb-muted);">
            ${renderRichText(trick.subtitle)}
          </p>
        `,
        headerHost,
      );
    }

    const toolbarHost = container.querySelector<HTMLElement>('[data-wb-toolbar]');
    if (toolbarHost) {
      render(
        html`
          <div class="flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex flex-wrap items-center gap-2">
              ${trick.hasNaiveMode
                ? html`
                    <div class="nb-seg" role="group" aria-label="Compare naive vs trick">
                      <button
                        type="button"
                        aria-pressed=${String(mode === 'naive')}
                        @click=${() => {
                          mode = 'naive';
                          soundEngine.playSwitch(false);
                          renderChrome();
                          notifyStageUpdate();
                        }}
                      >
                        ${trick.naiveLabel ?? 'Naive'}
                      </button>
                      <button
                        type="button"
                        aria-pressed=${String(mode === 'trick')}
                        @click=${() => {
                          mode = 'trick';
                          soundEngine.playSwitch(true);
                          renderChrome();
                          notifyStageUpdate();
                        }}
                      >
                        ${trick.trickLabel ?? 'Trick ✓'}
                      </button>
                    </div>
                  `
                : ''}
              ${trick.supportsSlowMo !== false
                ? html`
                    <div class="nb-seg" role="group" aria-label="Time scale">
                      ${([1, 0.5, 0.2] as const).map(
                        (scale) => html`
                          <button
                            type="button"
                            aria-pressed=${String(timeScale === scale)}
                            @click=${() => {
                              timeScale = scale;
                              soundEngine.playTick(scale === 1 ? 1.2 : scale === 0.5 ? 0.95 : 0.75);
                              renderChrome();
                              notifyStageUpdate();
                            }}
                          >
                            ${scale}×
                          </button>
                        `,
                      )}
                    </div>
                  `
                : ''}
              ${trick.hasAutoMotion
                ? html`
                    <button
                      type="button"
                      class=${`nb-btn nb-btn-sm ${paused ? 'nb-btn-yellow' : ''}`}
                      @click=${() => {
                        paused = !paused;
                        soundEngine.playSwitch(!paused);
                        renderChrome();
                        notifyStageUpdate();
                      }}
                    >
                      ${paused ? '▶ Play' : '❚❚ Pause'}
                    </button>
                  `
                : ''}
            </div>

            <button
              type="button"
              class=${`nb-btn nb-btn-sm ${reducedSim ? 'nb-btn-pink' : ''}`}
              aria-pressed=${String(reducedSim)}
              title="Simulate prefers-reduced-motion: reduce"
              @click=${() => {
                progressStore.toggleReducedMotionSim();
                soundEngine.playSwitch(!reducedSim);
                renderChrome();
                notifyStageUpdate();
              }}
            >
              ${reducedSim ? 'Reduced Motion: ON' : 'Reduced Motion'}
            </button>
          </div>
        `,
        toolbarHost,
      );
    }

    const tabsHost = container.querySelector<HTMLElement>('[data-code-tabs]');
    if (tabsHost) {
      const tabs: Array<{ id: CodeTab; label: string }> = [
        { id: 'html', label: 'HTML' },
        { id: 'css', label: 'CSS' },
        { id: 'js', label: 'JS' },
      ];
      if (trick.code.react) {
        tabs.push({ id: 'react', label: 'React' });
      }
      render(
        html`
          <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2" style="background: var(--nb-surface-alt);">
            <div class="nb-seg" role="tablist" aria-label="Code language">
              ${tabs.map(
                (t) => html`
                  <button
                    type="button"
                    role="tab"
                    aria-selected=${String(activeCodeTab === t.id)}
                    @click=${() => {
                      activeCodeTab = t.id;
                      editor?.setTab(t.id);
                      soundEngine.playClick(true);
                      renderChrome();
                    }}
                  >
                    ${t.label}
                  </button>
                `,
              )}
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="nb-btn nb-btn-sm nb-btn-mint"
                @click=${() => {
                  soundEngine.playPop();
                  refreshSandboxPreview();
                }}
              >
                ▶ Run
              </button>
              <button
                type="button"
                class="nb-btn nb-btn-sm"
                @click=${() => {
                  docs.html = trick.code.html;
                  docs.css = trick.code.css;
                  docs.js = trick.code.js;
                  editor?.setDoc('html', docs.html);
                  editor?.setDoc('css', docs.css);
                  editor?.setDoc('js', docs.js);
                  soundEngine.playClick();
                  refreshSandboxPreview();
                }}
              >
                ↺ Reset
              </button>
              <button
                type="button"
                class="nb-btn nb-btn-sm nb-btn-yellow"
                @click=${async () => {
                  const text = editor?.getDoc(activeCodeTab) ?? docs[activeCodeTab];
                  try {
                    await navigator.clipboard.writeText(text);
                    copiedToast = true;
                    soundEngine.playSuccess();
                    renderChrome();
                    window.setTimeout(() => {
                      copiedToast = false;
                      renderChrome();
                    }, 1600);
                  } catch {
                    // clipboard blocked
                  }
                }}
              >
                ${copiedToast ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        `,
        tabsHost,
      );
    }
  }

  // Open, editorial structure: Stage + Controls → Rich Illustrated How It Works → Live Code Sandbox
  render(
    html`
      <div class="nb-shell py-5 sm:py-7">
        <div data-wb-header class="mb-5"></div>

        <!-- 1. Interactive Stage + Controls -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-10" aria-label="Interactive trick stage">
          <div class="lg:col-span-8 flex flex-col gap-3">
            <div data-wb-toolbar></div>
            <div class="nb-stage" data-stage-mount></div>
            <div class="flex flex-wrap items-center gap-2 min-h-6" data-metrics-host></div>
          </div>

          <aside class="lg:col-span-4 flex flex-col">
            <div class="nb-card p-5 flex flex-col gap-4">
              <div class="flex items-center justify-between border-b pb-2.5" style="border-color: var(--nb-border);">
                <h2 class="text-xs font-bold uppercase tracking-wider font-mono m-0" style="color: var(--nb-muted);">Controls</h2>
                <button
                  type="button"
                  class="text-xs font-mono font-semibold underline underline-offset-4 cursor-pointer bg-transparent border-0 hover:opacity-80"
                  style="color: var(--nb-muted);"
                  @click=${() => {
                    params = getDefaultParams(trick.controls);
                    timeScale = 1;
                    mode = 'trick';
                    paused = false;
                    soundEngine.playClick();
                    renderControlsHost();
                    renderChrome();
                    notifyStageUpdate();
                  }}
                >
                  Reset
                </button>
              </div>
              <div class="flex flex-col gap-4" data-controls-host></div>
            </div>
          </aside>
        </section>

        <!-- 2. Massively Enhanced "How It Works" — Ideas Behind It, Technical Illustration, Core Technique -->
        <section id="how-it-works" class="mb-10" aria-labelledby="how-it-works-heading">
          <div class="nb-card p-6 sm:p-8 flex flex-col gap-7">
            <!-- Section Header + Core Formula -->
            <div class="flex flex-wrap items-start justify-between gap-4 border-b pb-5" style="border-color: var(--nb-border);">
              <div class="flex flex-col gap-1.5">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="nb-badge nb-badge-pink">✦ How It Works</span>
                  ${guide
                    ? html`<span class="font-mono text-xs font-semibold" style="color: var(--nb-muted);">${renderRichText(guide.techniqueTitle)}</span>`
                    : ''}
                </div>
                <h2 id="how-it-works-heading" class="ww-display text-2xl sm:text-[1.75rem] font-bold leading-snug m-0">
                  ${guide ? renderRichText(guide.ideaHeadline) : trick.title}
                </h2>
              </div>
              ${guide?.formula
                ? html`
                    <div class="ww-formula-pill" title="Core formula / rule">
                      <span class="opacity-60 mr-1.5 select-none">CORE</span>
                      <code>${guide.formula}</code>
                    </div>
                  `
                : ''}
            </div>

            <!-- Idea Behind It + Custom SVG Technical Illustration -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div class="lg:col-span-5 flex flex-col gap-4">
                <div>
                  <h3 class="text-xs font-mono font-bold uppercase tracking-wider m-0 mb-2" style="color: var(--nb-pink);">
                    The Idea Behind It
                  </h3>
                  <p class="text-[0.95rem] m-0 leading-relaxed" style="color: var(--nb-ink);">
                    ${renderRichText(guide ? guide.ideaBody : trick.summary)}
                  </p>
                </div>

                <div
                  class="rounded-2xl p-4 border"
                  style="background: var(--nb-surface-alt); border-color: var(--nb-border);"
                >
                  <h4 class="text-[11px] font-mono font-bold uppercase tracking-wider m-0 mb-1.5" style="color: var(--nb-muted);">
                    Why It Feels Right
                  </h4>
                  <p class="text-sm m-0 leading-relaxed" style="color: var(--nb-muted);">
                    ${renderRichText(trick.whyItWorks)}
                  </p>
                </div>
              </div>

              <div class="lg:col-span-7">
                ${guide
                  ? renderTrickIllustration(trick.id, guide.illustrationCaption)
                  : ''}
              </div>
            </div>

            <!-- Core Technique Step-by-Step Breakdown -->
            ${guide
              ? html`
                  <div class="flex flex-col gap-3.5">
                    <div class="flex items-center justify-between gap-2">
                      <h3 class="text-xs font-mono font-bold uppercase tracking-wider m-0" style="color: var(--nb-cyan);">
                        Core Technique — Under the Hood
                      </h3>
                      <span class="font-mono text-[11px]" style="color: var(--nb-muted);">
                        ${guide.steps.length} mechanical steps
                      </span>
                    </div>

                    <ol class="m-0 p-0 list-none grid grid-cols-1 md:grid-cols-3 gap-4">
                      ${guide.steps.map(
                        (step, idx) => html`
                          <li class="ww-step-card">
                            <div class="flex items-center gap-2.5 mb-2">
                              <span class="ww-step-num">${String(idx + 1).padStart(2, '0')}</span>
                              <h4 class="text-sm font-bold m-0 leading-snug">${renderRichText(step.label)}</h4>
                            </div>
                            <p class="text-[0.84rem] m-0 leading-relaxed" style="color: var(--nb-muted);">
                              ${renderRichText(step.detail)}
                            </p>
                          </li>
                        `,
                      )}
                    </ol>
                  </div>
                `
              : ''}

            <!-- Takeaways + Watch-Out Pitfalls -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div
                class="rounded-2xl p-5 border flex flex-col gap-2.5"
                style="background: var(--nb-surface-alt); border-color: var(--nb-border);"
              >
                <h3 class="text-xs font-mono font-bold uppercase tracking-wider m-0" style="color: var(--ww-emerald-ink);">
                  ✓ Key Takeaways
                </h3>
                <ul class="m-0 pl-4 text-sm flex flex-col gap-2 leading-relaxed">
                  ${trick.keyTakeaways.map((item) => html`<li>${renderRichText(item)}</li>`)}
                </ul>
              </div>

              ${guide && guide.pitfalls.length > 0
                ? html`
                    <div class="ww-pitfall-box">
                      <h3 class="text-xs font-mono font-bold uppercase tracking-wider m-0" style="color: var(--ww-amber-ink);">
                        ⚠ Subtle Gotchas &amp; Tradeoffs
                      </h3>
                      <ul class="m-0 pl-4 text-sm flex flex-col gap-2 leading-relaxed">
                        ${guide.pitfalls.map((item) => html`<li>${renderRichText(item)}</li>`)}
                      </ul>
                    </div>
                  `
                : ''}
            </div>
          </div>
        </section>

        <!-- 3. Live Code & Sandbox -->
        <section id="code-sandbox" class="mb-10" aria-labelledby="sandbox-heading">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div class="flex items-center gap-2.5">
              <span class="nb-badge nb-badge-cyan">⌨ Interactive Code</span>
              <h2 id="sandbox-heading" class="ww-display text-xl sm:text-2xl font-bold m-0">
                Remix &amp; Live Sandbox
              </h2>
            </div>
            <span class="font-mono text-xs" style="color: var(--nb-muted);">
              Edits auto-run inside an isolated iframe
            </span>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div class="lg:col-span-7 nb-card overflow-hidden flex flex-col">
              <div data-code-tabs></div>
              <div class="nb-cm-host" data-cm-mount></div>
            </div>

            <div class="lg:col-span-5 nb-card overflow-hidden flex flex-col">
              <div
                class="flex items-center justify-between px-4 py-2.5 border-b font-mono text-xs font-semibold uppercase"
                style="background: var(--ww-sky-soft); color: var(--ww-sky-ink); border-color: var(--nb-border);"
              >
                <span>Live Preview</span>
                <span>Auto-Run</span>
              </div>
              <iframe
                data-sandbox-frame
                title=${`${trick.title} live sandbox preview`}
                sandbox="allow-scripts"
                class="w-full flex-1 min-h-[270px] border-0"
                style="background: var(--nb-surface);"
              ></iframe>
              <div
                data-console-host
                class="px-3.5 py-2 font-mono text-xs border-t max-h-24 overflow-y-auto"
                style="background: #09090b; color: #fafafa; border-color: var(--nb-border);"
              ></div>
            </div>
          </div>
        </section>

        <!-- Prev / Next Navigation -->
        <nav
          class="flex flex-wrap items-center justify-between gap-4 pt-5 border-t"
          style="border-color: var(--nb-border);"
          aria-label="Adjacent tricks"
        >
          <div>
            ${prevTrick
              ? html`
                  <a
                    href=${`/trick/${prevTrick.id}`}
                    class="nb-btn nb-btn-sm nb-btn-pill"
                    @click=${(e: Event) => {
                      e.preventDefault();
                      router.navigate({ view: 'trick', id: prevTrick.id });
                    }}
                  >
                    ← #${String(prevTrick.number).padStart(2, '0')} ${prevTrick.title}
                  </a>
                `
              : ''}
          </div>
          <div>
            ${nextTrick
              ? html`
                  <a
                    href=${`/trick/${nextTrick.id}`}
                    class="nb-btn nb-btn-sm nb-btn-pill nb-btn-ink"
                    @click=${(e: Event) => {
                      e.preventDefault();
                      router.navigate({ view: 'trick', id: nextTrick.id });
                    }}
                  >
                    #${String(nextTrick.number).padStart(2, '0')} ${nextTrick.title} →
                  </a>
                `
              : ''}
          </div>
        </nav>
      </div>
    `,
    container,
  );

  function renderControlsHost(): void {
    const controlsHost = container.querySelector<HTMLElement>('[data-controls-host]');
    if (!controlsHost) return;
    render(
      trick.controls.length === 0
        ? html`<p class="text-xs font-mono m-0" style="color: var(--nb-muted);">Interact directly with the stage.</p>`
        : html`${trick.controls.map((c) => renderControl(c))}`,
      controlsHost,
    );
  }

  renderChrome();
  renderControlsHost();

  // Mount interactive stage
  const stageMount = container.querySelector<HTMLElement>('[data-stage-mount]')!;
  const ctx: StageContext = {
    container: stageMount,
    getState: getStageState,
    sound: soundEngine,
    setMetric(label, value) {
      const existing = metrics.find((m) => m.label === label);
      if (existing) existing.value = value;
      else metrics = [...metrics, { label, value }];
      renderMetrics();
    },
    onCleanup(fn) {
      stageCleanups.push(fn);
    },
    onAction(key, handler) {
      actionHandlers.set(key, handler);
    },
    onUpdate(handler) {
      updateHandlers.push(handler);
    },
  };
  trick.mountStage(ctx);

  // Mount CodeMirror 6 editor
  const cmMount = container.querySelector<HTMLElement>('[data-cm-mount]')!;
  editor = mountCodeMirrorEditor({
    host: cmMount,
    docs,
    initialTab: activeCodeTab,
    onChange(tab, value) {
      docs[tab] = value;
      if (tab !== 'react') scheduleSandboxPreview();
    },
  });

  // Listen to sandbox console postMessages
  const onMessage = (ev: MessageEvent) => {
    const d = ev.data;
    if (d && d.type === 'juicebox-console' && d.channel === channelId) {
      consoleEntries = [...consoleEntries.slice(-14), { level: d.level, text: String(d.text) }];
      renderConsole();
    }
  };
  window.addEventListener('message', onMessage);

  const unsubTheme = subscribeTheme(() => refreshSandboxPreview());
  const unsubProgress = progressStore.subscribe(() => {
    renderChrome();
    notifyStageUpdate();
  });

  refreshSandboxPreview();

  return () => {
    if (sandboxTimer !== null) window.clearTimeout(sandboxTimer);
    window.removeEventListener('message', onMessage);
    unsubTheme();
    unsubProgress();
    editor?.destroy();
    for (const fn of stageCleanups) {
      try {
        fn();
      } catch {
        // ignore cleanup error
      }
    }
  };
}
