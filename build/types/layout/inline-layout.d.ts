import type { BestFitValue } from '../core/types';
import { type WhitespaceValue } from './constants';
import type { InlineChildSource, InlineLayoutParams, InlineLinesResult } from './types';
export interface ComputeLinesParams {
    readonly innerWidth: number;
    readonly interLine: number;
    readonly whiteSpace: WhitespaceValue;
    readonly children: readonly InlineChildSource[];
}
export declare function computeInlineLines(params: ComputeLinesParams): InlineLinesResult;
export declare function computeInlinesLayout(params: InlineLayoutParams): InlineLinesResult;
export interface BestFitParams {
    readonly mode: BestFitValue;
    readonly innerHeight: number;
    readonly initialMultiplier: number;
    readonly measureHeight: (multiplier: number) => number;
    readonly resetToBaseSize: () => void;
}
export declare function computeBestFit(params: BestFitParams): void;
