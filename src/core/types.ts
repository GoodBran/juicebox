export type TrickBadge = 'CORE' | 'QUICK WIN' | 'GOTCHA' | 'CAPSTONE' | 'CRAFT';

export interface BadgePalette {
  softBg: string;
  softText: string;
  accent: string;
}

export const BADGE_PALETTE: Record<TrickBadge, BadgePalette> = {
  CORE: {
    softBg: 'var(--ww-amber-soft)',
    softText: 'var(--ww-amber-ink)',
    accent: 'var(--nb-yellow)',
  },
  'QUICK WIN': {
    softBg: 'var(--ww-emerald-soft)',
    softText: 'var(--ww-emerald-ink)',
    accent: 'var(--nb-mint)',
  },
  GOTCHA: {
    softBg: 'var(--ww-coral-soft)',
    softText: 'var(--ww-coral-ink)',
    accent: 'var(--nb-pink)',
  },
  CAPSTONE: {
    softBg: 'var(--ww-violet-soft)',
    softText: 'var(--ww-violet-ink)',
    accent: 'var(--nb-violet)',
  },
  CRAFT: {
    softBg: 'var(--ww-sky-soft)',
    softText: 'var(--ww-sky-ink)',
    accent: 'var(--nb-cyan)',
  },
};

export interface RangeControl {
  type: 'range';
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit?: string;
}

export interface ToggleControl {
  type: 'toggle';
  key: string;
  label: string;
  defaultValue: boolean;
}

export interface SelectControl {
  type: 'select';
  key: string;
  label: string;
  options: Array<{ value: string; label: string }>;
  defaultValue: string;
}

export interface ActionControl {
  type: 'action';
  key: string;
  label: string;
}

export type ControlSpec = RangeControl | ToggleControl | SelectControl | ActionControl;

export type ControlValues = Record<string, number | boolean | string>;

export interface TrickCode {
  html: string;
  css: string;
  js: string;
  react?: string;
}

export interface SoundPlayer {
  isMuted(): boolean;
  playClick(variation?: boolean): void;
  playPop(pitch?: number): void;
  playTick(pitch?: number): void;
  playSwitch(on: boolean): void;
  playBoop(): void;
  playBurst(intensity?: number): void;
  playSuccess(): void;
  playWhoosh(pitch?: number): void;
}

export interface StageState {
  params: ControlValues;
  timeScale: number;
  mode: 'trick' | 'naive';
  reducedMotion: boolean;
  paused: boolean;
}

export interface StageContext {
  container: HTMLElement;
  getState(): StageState;
  sound: SoundPlayer;
  setMetric(label: string, value: string): void;
  onCleanup(fn: () => void): void;
  onAction(key: string, handler: () => void): void;
  onUpdate(handler: (state: StageState) => void): void;
}

export interface TechniqueStep {
  label: string;
  detail: string;
}

export interface HowItWorksGuide {
  /** Memorable one-line mental model headline */
  ideaHeadline: string;
  /** Deeper explanation of the underlying intuition / why the naive approach fails */
  ideaBody: string;
  /** Name of the core mechanism / technique */
  techniqueTitle: string;
  /** Optional concise mathematical formula or CSS/DOM rule */
  formula?: string;
  /** Ordered mechanical breakdown of how the browser executes the core technique */
  steps: TechniqueStep[];
  /** Caption explaining what to notice in the accompanying technical illustration */
  illustrationCaption: string;
  /** Subtle edge cases, browser quirks, or physics tradeoffs */
  pitfalls: string[];
}

export interface TrickDefinition {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  badge: TrickBadge;
  summary: string;
  whyItWorks: string;
  keyTakeaways: string[];
  tags: string[];
  controls: ControlSpec[];
  hasNaiveMode?: boolean;
  naiveLabel?: string;
  trickLabel?: string;
  supportsSlowMo?: boolean;
  hasAutoMotion?: boolean;
  code: TrickCode;
  mountStage(ctx: StageContext): void;
}

export function getDefaultParams(controls: ControlSpec[]): ControlValues {
  const out: ControlValues = {};
  for (const c of controls) {
    if (c.type !== 'action') {
      out[c.key] = c.defaultValue;
    }
  }
  return out;
}
