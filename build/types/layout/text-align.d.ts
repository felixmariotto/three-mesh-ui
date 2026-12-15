import { type TextAlignValue } from './constants';
import type { InlineLine } from './types';
export interface ApplyTextAlignParams {
    readonly lines: readonly InlineLine[];
    readonly alignment: TextAlignValue;
    readonly innerWidth: number;
}
export declare function applyTextAlign(params: ApplyTextAlignParams): void;
