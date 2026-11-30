import type { TrackId } from './types';

export type Route =
  | { view: 'home' }
  | { view: 'track'; track: TrackId }
  | { view: 'trick'; id: string }
  | { view: 'arcade'; tool: string }
  | { view: 'toolkit' };

const VALID_TRACKS = new Set<TrackId>(['particles', 'svg', 'design']);
const VALID_TOOLS = new Set(['curve', 'pathstepper', 'spring-baker', 'chaos-lab', 'swoop-builder']);

export function parseRoute(pathname: string, hash = ''): Route {
  const raw = hash.startsWith('#/') ? hash.slice(1) : pathname;
  const clean = raw.replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 0) return { view: 'home' };
  if (parts[0] === 'track' && parts[1] && VALID_TRACKS.has(parts[1] as TrackId)) {
    return { view: 'track', track: parts[1] as TrackId };
  }
  if (parts[0] === 'trick' && parts[1]) {
    return { view: 'trick', id: decodeURIComponent(parts[1]) };
  }
  if (parts[0] === 'arcade') {
    const tool = parts[1] && VALID_TOOLS.has(parts[1]) ? parts[1] : 'curve';
    return { view: 'arcade', tool };
  }
  if (parts[0] === 'toolkit') {
    return { view: 'toolkit' };
  }
  return { view: 'home' };
}

export function routeToPath(route: Route): string {
  switch (route.view) {
    case 'home':
      return '/';
    case 'track':
      return `/track/${route.track}`;
    case 'trick':
      return `/trick/${encodeURIComponent(route.id)}`;
    case 'arcade':
      return `/arcade/${route.tool}`;
    case 'toolkit':
      return '/toolkit';
  }
}

export class AppRouter {
  private listeners = new Set<(route: Route) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('popstate', () => this.emit());
      // Support legacy hash links by normalizing into clean path
      if (window.location.hash.startsWith('#/')) {
        const next = routeToPath(parseRoute(window.location.pathname, window.location.hash));
        window.history.replaceState(null, '', next);
      }
    }
  }

  current(): Route {
    if (typeof window === 'undefined') return { view: 'home' };
    return parseRoute(window.location.pathname, window.location.hash);
  }

  navigate(route: Route): void {
    if (typeof window === 'undefined') return;
    const target = routeToPath(route);
    if (window.location.pathname !== target) {
      window.history.pushState(null, '', target);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    this.emit();
  }

  subscribe(fn: (route: Route) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    const r = this.current();
    for (const fn of this.listeners) fn(r);
  }
}

export const router = new AppRouter();
