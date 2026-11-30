import { particleBasicTricks } from './basics';
import { particleAdvancedTricks } from './advanced';
import type { TrickDefinition } from '../../core/types';

export const track1Tricks: TrickDefinition[] = [
  ...particleBasicTricks,
  ...particleAdvancedTricks,
];
