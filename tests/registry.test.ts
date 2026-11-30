import { describe, expect, it } from 'vitest';
import { ALL_TRICKS, getAdjacentTricks, getTrickById } from '../src/tricks/registry';
import { HOW_IT_WORKS } from '../src/tricks/howItWorks';
import { getDefaultParams } from '../src/core/types';
import { renderTrickIllustration } from '../src/ui/trickIllustrations';

describe('34-trick unified catalog registry', () => {
  it('contains all 34 tricks numbered 1..34 with unique ids', () => {
    expect(ALL_TRICKS).toHaveLength(34);
    const ids = new Set(ALL_TRICKS.map((t) => t.id));
    expect(ids.size).toBe(34);
    expect(ALL_TRICKS.map((t) => t.number)).toEqual(
      Array.from({ length: 34 }, (_, i) => i + 1),
    );
  });

  it('provides deep How It Works guides, illustrations, and runnable starter code for all 34 tricks', () => {
    for (const trick of ALL_TRICKS) {
      expect(trick.title.length).toBeGreaterThan(2);
      expect(trick.code.html.trim().length).toBeGreaterThan(0);
      expect(trick.keyTakeaways.length).toBeGreaterThanOrEqual(2);
      expect('realWorldExamples' in trick).toBe(false);

      const guide = HOW_IT_WORKS[trick.id];
      expect(guide, `missing HOW_IT_WORKS entry for ${trick.id}`).toBeDefined();
      expect(guide.ideaHeadline.length).toBeGreaterThan(10);
      expect(guide.ideaBody.length).toBeGreaterThan(40);
      expect(guide.techniqueTitle.length).toBeGreaterThan(5);
      expect(guide.steps.length).toBeGreaterThanOrEqual(3);
      expect(guide.illustrationCaption.length).toBeGreaterThan(20);
      expect(guide.pitfalls.length).toBeGreaterThanOrEqual(2);

      const illustration = renderTrickIllustration(trick.id, guide.illustrationCaption);
      expect(illustration.strings.join('')).toContain('<svg');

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
