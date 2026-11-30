import { html, render } from 'lit-html';
import type {
  ControlSpec,
  ControlValues,
  StageContext,
  StageState,
  TrickDefinition,
} from '../core/types';
import { TRACKS, getDefaultParams } from '../core/types';
import { soundEngine } from '../core/sound';
import { progressStore } from '../core/progress';
import { buildSandboxSrcdoc } from '../core/sandbox';
import { getRenderedScheme, subscribeTheme } from '../core/theme';
import { mountCodeMirrorEditor, type CodeMirrorController, type CodeTab } from './codeEditor';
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
  const trackMeta = TRACKS.find((t) => t.id === trick.track)!;

  let params: ControlValues = getDefaultParams(trick.controls);
  let timeScale = 1;
  let mode: 'trick' | 'naive' = 'trick';
  let paused = false;
  let activeCodeTab: CodeTab = trick.code.js.trim() ? 'js' : 'css';
  let lowerPanel: 'sandbox' | 'notes' | 'examples' = 'sandbox';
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

  function syncLowerPanels(): void {
    const sbPanel = container.querySelector<HTMLElement>('[data-panel-sandbox]');
    const notesPanel = container.querySelector<HTMLElement>('[data-panel-notes]');
    const examplesPanel = container.querySelector<HTMLElement>('[data-panel-examples]');
    if (sbPanel) sbPanel.hidden = lowerPanel !== 'sandbox';
    if (notesPanel) notesPanel.hidden = lowerPanel !== 'notes';
    if (examplesPanel) examplesPanel.hidden = lowerPanel !== 'examples';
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
                href=${`/track/${trick.track}`}
                class="nb-badge shrink-0"
                style=${`background: ${trackMeta.softBg}; color: ${trackMeta.softText}; border-color: transparent;`}
                @click=${(e: Event) => {
                  e.preventDefault();
                  router.navigate({ view: 'track', track: trick.track });
                }}
              >
                ← ${trackMeta.shortTitle}
              </a>
              <span class="font-mono text-sm font-semibold opacity-60">
                #${String(trick.number).padStart(2, '0')}
              </span>
              <h1 class="ww-display text-2xl sm:text-3xl font-bold tracking-tight m-0 truncate">
                ${trick.title}
              </h1>
            </div>

            <div class="flex items-center gap-2 shrink-0">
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

    const lowerTabsHost = container.querySelector<HTMLElement>('[data-lower-tabs]');
    if (lowerTabsHost) {
      const examples = trick.realWorldExamples ?? [];
      render(
        html`
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div class="nb-seg" role="tablist" aria-label="Code, explanation, or real-world examples">
              <button
                type="button"
                role="tab"
                aria-selected=${String(lowerPanel === 'sandbox')}
                @click=${() => {
                  lowerPanel = 'sandbox';
                  soundEngine.playClick(true);
                  renderChrome();
                  syncLowerPanels();
                }}
              >
                Code &amp; Sandbox
              </button>
              <button
                type="button"
                role="tab"
                aria-selected=${String(lowerPanel === 'notes')}
                @click=${() => {
                  lowerPanel = 'notes';
                  soundEngine.playClick(true);
                  renderChrome();
                  syncLowerPanels();
                }}
              >
                How It Works
              </button>
              ${examples.length > 0
                ? html`
                    <button
                      type="button"
                      role="tab"
                      aria-selected=${String(lowerPanel === 'examples')}
                      @click=${() => {
                        lowerPanel = 'examples';
                        soundEngine.playClick(true);
                        renderChrome();
                        syncLowerPanels();
                      }}
                    >
                      In Production (${examples.length})
                    </button>
                  `
                : ''}
            </div>

            ${examples.length > 0 && lowerPanel !== 'examples'
              ? html`
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="font-mono text-[11px] uppercase tracking-wide mr-1" style="color: var(--nb-muted);">
                      Seen in:
                    </span>
                    ${examples.map(
                      (ex) => html`
                        <button
                          type="button"
                          class="ww-prod-chip"
                          title=${`${ex.product}: ${ex.where}`}
                          @click=${() => {
                            lowerPanel = 'examples';
                            soundEngine.playClick(true);
                            renderChrome();
                            syncLowerPanels();
                          }}
                        >
                          <span style="color: var(--nb-pink);">✦</span>
                          <span>${ex.product}</span>
                        </button>
                      `,
                    )}
                  </div>
                `
              : ''}
          </div>
        `,
        lowerTabsHost,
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

  // Clean structural skeleton: Interactive Stage + Controls first, tabbed Code/Notes below
  render(
    html`
      <div class="nb-shell py-5 sm:py-7">
        <div data-wb-header class="mb-5"></div>

        <!-- Stage + Clean Controls -->
        <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-8" aria-label="Interactive trick stage">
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

        <!-- Progressive Disclosure: Code & Sandbox OR How It Works -->
        <section class="mb-8" aria-label="Code editor and explanation">
          <div data-lower-tabs></div>

          <div data-panel-sandbox class="grid grid-cols-1 lg:grid-cols-12 gap-5">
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
                style="background: #171326; color: #faf6ee; border-color: var(--nb-border);"
              ></div>
            </div>
          </div>

          <div data-panel-notes hidden class="nb-card p-6 max-w-3xl flex flex-col gap-4">
            <p class="text-base m-0 leading-relaxed font-medium">${trick.summary}</p>
            <p class="text-sm m-0 leading-relaxed" style="color: var(--nb-muted);">${trick.whyItWorks}</p>
            <ul class="m-0 pl-5 text-sm flex flex-col gap-2">
              ${trick.keyTakeaways.map((item) => html`<li>${item}</li>`)}
            </ul>
          </div>

          <div data-panel-examples hidden class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            ${(trick.realWorldExamples ?? []).map(
              (ex) => html`
                <article class="nb-card p-5 flex flex-col justify-between gap-3">
                  <div class="flex flex-col gap-2">
                    <div class="flex items-center justify-between gap-2">
                      <span
                        class="nb-badge"
                        style=${`background: ${trackMeta.softBg}; color: ${trackMeta.softText}; border-color: transparent;`}
                      >
                        ${ex.product}
                      </span>
                      ${ex.url
                        ? html`
                            <a
                              href=${ex.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              class="font-mono text-xs font-semibold hover:text-[var(--nb-pink)] transition-colors"
                              style="color: var(--nb-muted);"
                            >
                              Visit ↗
                            </a>
                          `
                        : ''}
                    </div>
                    <h3 class="text-base font-bold m-0 leading-snug">${ex.where}</h3>
                    <p class="text-sm m-0 leading-relaxed" style="color: var(--nb-muted);">${ex.detail}</p>
                  </div>
                </article>
              `,
            )}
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
  syncLowerPanels();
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
