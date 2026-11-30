import { svgGeometryTricks } from './geometry';
import { svgSpringsAndMasksTricks } from './springsAndMasks';
import type { TrickDefinition } from '../../core/types';

export const track2Tricks: TrickDefinition[] = [
  ...svgGeometryTricks,
  ...svgSpringsAndMasksTricks,
];
