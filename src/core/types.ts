export type TrackId = 'particles' | 'svg' | 'design';

export type TrickBadge = 'CORE' | 'QUICK WIN' | 'GOTCHA' | 'CAPSTONE' | 'CRAFT';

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

export interface RealWorldExample {
  product: string;
  where: string;
  detail: string;
  url?: string;
}

export interface TrickDefinition {
  id: string;
  number: number;
  track: TrackId;
  title: string;
  subtitle: string;
  badge: TrickBadge;
  summary: string;
  whyItWorks: string;
  keyTakeaways: string[];
  realWorldExamples?: RealWorldExample[];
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

export interface TrackMeta {
  id: TrackId;
  number: string;
  title: string;
  shortTitle: string;
  tagline: string;
  accent: string;
  accentText: string;
  softBg: string;
  softText: string;
}

export const TRACKS: TrackMeta[] = [
  {
    id: 'particles',
    number: '01',
    title: 'Particles & Motion Foundations',
    shortTitle: 'Particles',
    tagline: 'DOM lifecycles, transforms, Bézier curves, polar trig, normalization & juice.',
    accent: 'var(--nb-yellow)',
    accentText: '#261605',
    softBg: 'var(--ww-amber-soft)',
    softText: 'var(--ww-amber-ink)',
  },
  {
    id: 'svg',
    number: '02',
    title: 'The Magic of SVG & Springs',
    shortTitle: 'SVG & Springs',
    tagline: 'Paths, viewBox, self-drawing strokes, real spring physics, CSS linear() & masks.',
    accent: 'var(--nb-cyan)',
    accentText: '#072236',
    softBg: 'var(--ww-sky-soft)',
    softText: 'var(--ww-sky-ink)',
  },
  {
    id: 'design',
    number: '03',
    title: 'Animation Design Craft & Sound',
    shortTitle: 'Design & Sound',
    tagline: 'Boops, button scaling, squash & stretch, nested transforms, staggers & tactile audio.',
    accent: 'var(--nb-pink)',
    accentText: '#ffffff',
    softBg: 'var(--ww-coral-soft)',
    softText: 'var(--ww-coral-ink)',
  },
];

export function getDefaultParams(controls: ControlSpec[]): ControlValues {
  const out: ControlValues = {};
  for (const c of controls) {
    if (c.type !== 'action') {
      out[c.key] = c.defaultValue;
    }
  }
  return out;
}
