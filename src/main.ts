import './styles/app.css';
import { html, render } from 'lit-html';
import { router, type Route } from './core/router';
import { initThemeSync, subscribeTheme, toggleColorScheme } from './core/theme';
import { soundEngine } from './core/sound';
import { progressStore } from './core/progress';
import { TRACKS } from './core/types';
import { ALL_TRICKS, getAdjacentTricks, getTrickById } from './tricks/registry';
import { mountHomeView } from './ui/homeView';
import { mountTrackView } from './ui/trackView';
import { mountTrickWorkbench } from './ui/workbench';
import { mountArcadeView } from './arcade/arcadeView';
import { mountToolkitView } from './ui/toolkitView';
import { mountSearchDialog } from './ui/searchDialog';
import { renderJuiceboxLogo } from './ui/logo';

initThemeSync();
if (progressStore.isReducedMotionSim()) {
  document.documentElement.setAttribute('data-reduced-motion-sim', '');
}

const appRoot = document.getElementById('app')!;

// Build persistent chrome shell once
appRoot.innerHTML = `
  <div class="min-h-svh flex flex-col">
    <header class="nb-masthead" data-masthead></header>
    <main id="main-content" class="flex-1" tabindex="-1" data-main></main>
    <footer class="border-t py-6 mt-14" style="border-color: var(--nb-border); background: var(--nb-surface);" data-footer></footer>
  </div>
`;

const mastheadHost = appRoot.querySelector<HTMLElement>('[data-masthead]')!;
const mainHost = appRoot.querySelector<HTMLElement>('[data-main]')!;
const footerHost = appRoot.querySelector<HTMLElement>('[data-footer]')!;

const searchDialog = mountSearchDialog(document.body, () => ALL_TRICKS);

let unmountCurrentView: (() => void) | null = null;

function renderChrome(route: Route): void {
  const muted = soundEngine.isMuted();
  const studied = progressStore.getStudiedCount();

  render(
    html`
      <div class="nb-shell py-3 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <a
            href="/"
            class="jb-logo-trigger inline-flex items-center gap-2 font-bold text-xl tracking-tight"
            @click=${(e: Event) => {
              e.preventDefault();
              soundEngine.playBoop();
              router.navigate({ view: 'home' });
            }}
          >
            ${renderJuiceboxLogo(36)}
            <span class="ww-display font-bold text-[1.2rem] tracking-tight">Juicebox</span>
          </a>

          <nav class="hidden md:flex items-center gap-1" aria-label="Primary">
            ${TRACKS.map(
              (tr) => html`
                <a
                  href=${`/track/${tr.id}`}
                  class="nb-nav-link"
                  aria-current=${route.view === 'track' && route.track === tr.id ? 'page' : 'false'}
                  @click=${(e: Event) => {
                    e.preventDefault();
                    soundEngine.playClick(true);
                    router.navigate({ view: 'track', track: tr.id });
                  }}
                >
                  ${tr.shortTitle}
                </a>
              `,
            )}
            <a
              href="/arcade/curve"
              class="nb-nav-link"
              aria-current=${route.view === 'arcade' ? 'page' : 'false'}
              @click=${(e: Event) => {
                e.preventDefault();
                soundEngine.playClick(true);
                router.navigate({ view: 'arcade', tool: 'curve' });
              }}
            >
              Arcade
            </a>
            <a
              href="/toolkit"
              class="nb-nav-link"
              aria-current=${route.view === 'toolkit' ? 'page' : 'false'}
              @click=${(e: Event) => {
                e.preventDefault();
                soundEngine.playClick(true);
                router.navigate({ view: 'toolkit' });
              }}
            >
              Toolkit
            </a>
          </nav>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="nb-btn nb-btn-sm font-mono"
            @click=${() => {
              soundEngine.playClick(true);
              searchDialog.open();
            }}
          >
            <span>Search</span>
            <kbd class="text-[10px] px-1.5 py-0.5 rounded-md border" style="border-color: var(--nb-border-strong); background: var(--nb-surface-alt);">⌘K</kbd>
          </button>

          <button
            type="button"
            class=${`nb-btn nb-btn-sm ${muted ? '' : 'nb-btn-cyan'}`}
            aria-pressed=${String(muted)}
            aria-label=${muted ? 'Unmute UI sounds' : 'Mute UI sounds'}
            title=${muted ? 'Unmute UI sounds' : 'Mute UI sounds'}
            @click=${() => {
              soundEngine.toggleMute();
              renderChrome(router.current());
            }}
          >
            ${muted ? '🔇' : '🔊'}
          </button>

          <button
            type="button"
            class="nb-btn nb-btn-sm"
            title="Toggle color theme"
            @click=${() => {
              toggleColorScheme();
              soundEngine.playSwitch(true);
            }}
          >
            <span class="theme-icon-moon" aria-hidden="true">🌙</span>
            <span class="theme-icon-sun" aria-hidden="true">☀️</span>
            <span class="visually-hidden theme-icon-moon">Switch to dark theme</span>
            <span class="visually-hidden theme-icon-sun">Switch to light theme</span>
          </button>
        </div>
      </div>

      <!-- Compact mobile nav strip -->
      <nav
        class="flex md:hidden items-center gap-1.5 overflow-x-auto px-3 pb-2.5 border-t pt-2"
        style="border-color: var(--nb-border);"
        aria-label="Mobile navigation"
      >
        ${TRACKS.map(
          (tr) => html`
            <a
              href=${`/track/${tr.id}`}
              class="nb-nav-link text-xs shrink-0"
              aria-current=${route.view === 'track' && route.track === tr.id ? 'page' : 'false'}
              @click=${(e: Event) => {
                e.preventDefault();
                router.navigate({ view: 'track', track: tr.id });
              }}
            >
              ${tr.shortTitle}
            </a>
          `,
        )}
        <a
          href="/arcade/curve"
          class="nb-nav-link text-xs shrink-0"
          aria-current=${route.view === 'arcade' ? 'page' : 'false'}
          @click=${(e: Event) => {
            e.preventDefault();
            router.navigate({ view: 'arcade', tool: 'curve' });
          }}
        >
          Arcade
        </a>
        <a
          href="/toolkit"
          class="nb-nav-link text-xs shrink-0"
          aria-current=${route.view === 'toolkit' ? 'page' : 'false'}
          @click=${(e: Event) => {
            e.preventDefault();
            router.navigate({ view: 'toolkit' });
          }}
        >
          Toolkit
        </a>
      </nav>
    `,
    mastheadHost,
  );

  render(
    html`
      <div class="nb-shell flex flex-wrap items-center justify-between gap-3 text-xs" style="color: var(--nb-muted);">
        <div class="flex flex-wrap items-center gap-3">
          <span class="nb-badge nb-badge-pink">JUICEBOX</span>
          <span>
            Built by
            <a
              href="https://goodbran.com/"
              target="_blank"
              rel="noopener noreferrer"
              class="font-semibold underline decoration-1 underline-offset-4 hover:text-[var(--nb-pink)] transition-colors"
              style="color: var(--nb-ink);"
            >goodbran.com ↗</a>
          </span>
          <span aria-hidden="true" class="opacity-40">·</span>
          <span>100% client-side · Zero backend</span>
        </div>
        <div class="font-mono">
          Progress saved locally: <strong style="color: var(--nb-ink);">${studied} / ${ALL_TRICKS.length}</strong> tricks practiced
        </div>
      </div>
    `,
    footerHost,
  );
}

function renderRoute(route: Route): void {
  if (unmountCurrentView) {
    unmountCurrentView();
    unmountCurrentView = null;
  }
  // Mount each route into a fresh child node so lit-html never reuses a stale RootPart
  // whose internal comment markers were cleared by innerHTML = ''.
  const viewHost = document.createElement('div');
  mainHost.replaceChildren(viewHost);

  renderChrome(route);

  if (route.view === 'home') {
    document.title = 'Juicebox // 34 Interactive Animation Tricks';
    unmountCurrentView = mountHomeView(viewHost);
  } else if (route.view === 'track') {
    const tr = TRACKS.find((t) => t.id === route.track)!;
    document.title = `${tr.shortTitle} // Juicebox`;
    unmountCurrentView = mountTrackView(viewHost, route.track);
  } else if (route.view === 'trick') {
    const trick = getTrickById(route.id);
    if (!trick) {
      router.navigate({ view: 'home' });
      return;
    }
    document.title = `#${String(trick.number).padStart(2, '0')} ${trick.title} // Juicebox`;
    const { prev, next } = getAdjacentTricks(trick.id);
    unmountCurrentView = mountTrickWorkbench({
      container: viewHost,
      trick,
      prevTrick: prev,
      nextTrick: next,
    });
  } else if (route.view === 'arcade') {
    document.title = 'Arcade Studios // Juicebox';
    unmountCurrentView = mountArcadeView(viewHost, route.tool);
  } else if (route.view === 'toolkit') {
    document.title = 'Utility Toolkit // Juicebox';
    unmountCurrentView = mountToolkitView(viewHost);
  }
}

router.subscribe(renderRoute);
progressStore.subscribe(() => renderChrome(router.current()));
soundEngine.subscribe(() => renderChrome(router.current()));
subscribeTheme(() => renderChrome(router.current()));

renderRoute(router.current());
