import type { TrackId, TrickDefinition } from '../core/types';
import { track1Tricks } from './particles';
import { track2Tricks } from './svg';
import { track3Tricks } from './design';

export const ALL_TRICKS: TrickDefinition[] = [
  ...track1Tricks,
  ...track2Tricks,
  ...track3Tricks,
].sort((a, b) => a.number - b.number);

export function getTrickById(id: string): TrickDefinition | undefined {
  return ALL_TRICKS.find((t) => t.id === id);
}

export function getTricksByTrack(track: TrackId): TrickDefinition[] {
  return ALL_TRICKS.filter((t) => t.track === track);
}

export function getAdjacentTricks(id: string): {
  prev?: TrickDefinition;
  next?: TrickDefinition;
} {
  const idx = ALL_TRICKS.findIndex((t) => t.id === id);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? ALL_TRICKS[idx - 1] : undefined,
    next: idx < ALL_TRICKS.length - 1 ? ALL_TRICKS[idx + 1] : undefined,
  };
}
