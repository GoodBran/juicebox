import { designInteractionTricks } from './interactions';
import { designChoreographyAndSoundTricks } from './choreographyAndSound';
import type { TrickDefinition } from '../../core/types';

export const track3Tricks: TrickDefinition[] = [
  ...designInteractionTricks,
  ...designChoreographyAndSoundTricks,
];
