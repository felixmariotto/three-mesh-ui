import type { BlockLayoutParams, BoxPosition, LayoutBoxInput } from './types';
export declare function computeGapTotal(count: number, gap: number): number;
export declare function sumChildrenSide(children: readonly LayoutBoxInput[], side: 'width' | 'height'): number;
export declare function getHighestChildSide(children: readonly LayoutBoxInput[], side: 'width' | 'height'): number;
export declare function computeBlockChildrenLayout(params: BlockLayoutParams): Map<number, BoxPosition>;
