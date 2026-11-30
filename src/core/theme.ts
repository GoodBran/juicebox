/**
 * Two-state color-scheme toggle conforming to modern-web-guidance `dark-mode-toggle`:
 * - Stores literal `'light'` or `'dark'` only when overriding the system preference
 * - Removes the stored value when reverting to match the current system preference
 * - Reflects state via `<meta name="color-scheme">` (never relies solely on JS classes)
 * - Syncs across tabs via `window` `storage` event
 */

export type ColorSchemeOverride = 'light' | 'dark' | null;

const STORAGE_KEY = 'color-scheme';
const listeners = new Set<() => void>();

export function getSystemScheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getStoredScheme(): ColorSchemeOverride {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function getRenderedScheme(): 'light' | 'dark' {
  return getStoredScheme() ?? getSystemScheme();
}

function applyMeta(override: ColorSchemeOverride): void {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = override ?? 'light dark';
  }
}

export function toggleColorScheme(): 'light' | 'dark' {
  const rendered = getRenderedScheme();
  const target: 'light' | 'dark' = rendered === 'dark' ? 'light' : 'dark';
  const system = getSystemScheme();

  let nextOverride: ColorSchemeOverride;
  if (target === system) {
    nextOverride = null;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  } else {
    nextOverride = target;
    try {
      localStorage.setItem(STORAGE_KEY, target);
    } catch {
      // ignore
    }
  }

  applyMeta(nextOverride);
  for (const fn of listeners) fn();
  return target;
}

export function initThemeSync(): void {
  if (typeof window === 'undefined') return;
  applyMeta(getStoredScheme());

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      applyMeta(getStoredScheme());
      for (const fn of listeners) fn();
    }
  });

  // Notify subscribers (e.g. CodeMirror theme) when system scheme changes while unpinned
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', () => {
      for (const fn of listeners) fn();
    });
  }
}

export function subscribeTheme(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
