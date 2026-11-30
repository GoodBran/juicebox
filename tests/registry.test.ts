import { describe, expect, it } from 'vitest';
import { ALL_TRICKS, getAdjacentTricks, getTrickById, getTricksByTrack } from '../src/tricks/registry';
import { getDefaultParams } from '../src/core/types';

describe('34-trick curriculum registry', () => {
  it('contains all 34 tricks numbered 1..34 with unique ids', () => {
    expect(ALL_TRICKS).toHaveLength(34);
    const ids = new Set(ALL_TRICKS.map((t) => t.id));
    expect(ids.size).toBe(34);
    expect(ALL_TRICKS.map((t) => t.number)).toEqual(
      Array.from({ length: 34 }, (_, i) => i + 1),
    );
  });

  it('covers all 3 learning tracks with complete metadata and runnable starter code', () => {
    expect(getTricksByTrack('particles')).toHaveLength(12);
    expect(getTricksByTrack('svg')).toHaveLength(12);
    expect(getTricksByTrack('design')).toHaveLength(10);

    for (const trick of ALL_TRICKS) {
      expect(trick.title.length).toBeGreaterThan(2);
      expect(trick.code.html.trim().length).toBeGreaterThan(0);
      expect(trick.keyTakeaways.length).toBeGreaterThanOrEqual(2);
      expect(trick.realWorldExamples?.length ?? 0).toBeGreaterThanOrEqual(2);
      const defaults = getDefaultParams(trick.controls);
      expect(typeof defaults).toBe('object');
    }
  });

  it('resolves lookup and prev/next navigation cleanly', () => {
    expect(getTrickById('boops')?.number).toBe(27);
    const adj = getAdjacentTricks('particle-lifecycle');
    expect(adj.prev).toBeUndefined();
    expect(adj.next?.id).toBe('containment-strategies');
  });
});
