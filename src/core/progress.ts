/**
 * Local-only persistence for studied tricks, bookmarks, and workbench preferences.
 */

const PROGRESS_KEY = 'juicebox-progress-v1';
const LEGACY_PROGRESS_KEY = 'jsmagic-progress-v1';

export interface ProgressState {
  studied: string[];
  bookmarks: string[];
  reducedMotionSim: boolean;
  personalizedCounts: Record<string, number>;
}

const DEFAULT_STATE: ProgressState = {
  studied: [],
  bookmarks: [],
  reducedMotionSim: false,
  personalizedCounts: {},
};

class ProgressStore {
  private state: ProgressState;
  private listeners = new Set<() => void>();

  constructor() {
    this.state = this.load();
  }

  private load(): ProgressState {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY) ?? localStorage.getItem(LEGACY_PROGRESS_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      return {
        studied: Array.isArray(parsed.studied) ? parsed.studied : [],
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        reducedMotionSim: Boolean(parsed.reducedMotionSim),
        personalizedCounts:
          parsed.personalizedCounts && typeof parsed.personalizedCounts === 'object'
            ? parsed.personalizedCounts
            : {},
      };
    } catch {
      return { ...DEFAULT_STATE };
    }
  }

  private save(): void {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(this.state));
    } catch {
      // ignore quota/private mode errors
    }
    for (const fn of this.listeners) fn();
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  isStudied(id: string): boolean {
    return this.state.studied.includes(id);
  }

  toggleStudied(id: string): boolean {
    if (this.isStudied(id)) {
      this.state.studied = this.state.studied.filter((x) => x !== id);
      this.save();
      return false;
    }
    this.state.studied = [...this.state.studied, id];
    this.save();
    return true;
  }

  isBookmarked(id: string): boolean {
    return this.state.bookmarks.includes(id);
  }

  toggleBookmark(id: string): boolean {
    if (this.isBookmarked(id)) {
      this.state.bookmarks = this.state.bookmarks.filter((x) => x !== id);
      this.save();
      return false;
    }
    this.state.bookmarks = [...this.state.bookmarks, id];
    this.save();
    return true;
  }

  getStudiedCount(): number {
    return this.state.studied.length;
  }

  getBookmarks(): string[] {
    return [...this.state.bookmarks];
  }

  isReducedMotionSim(): boolean {
    return this.state.reducedMotionSim;
  }

  setReducedMotionSim(next: boolean): void {
    this.state.reducedMotionSim = next;
    if (typeof document !== 'undefined') {
      document.documentElement.toggleAttribute('data-reduced-motion-sim', next);
    }
    this.save();
  }

  toggleReducedMotionSim(): boolean {
    this.setReducedMotionSim(!this.state.reducedMotionSim);
    return this.state.reducedMotionSim;
  }

  incrementPersonalizedCount(key: string): number {
    const next = (this.state.personalizedCounts[key] ?? 0) + 1;
    this.state.personalizedCounts = { ...this.state.personalizedCounts, [key]: next };
    this.save();
    return next;
  }

  getPersonalizedCount(key: string): number {
    return this.state.personalizedCounts[key] ?? 0;
  }

  resetPersonalizedCount(key: string): void {
    const copy = { ...this.state.personalizedCounts };
    delete copy[key];
    this.state.personalizedCounts = copy;
    this.save();
  }
}

export const progressStore = new ProgressStore();
