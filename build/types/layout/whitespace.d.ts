import { type LineBreakKindValue, type WhitespaceValue } from './constants';
import type { InlineGlyph } from './types';
export interface ShouldBreakParams {
    readonly inlines: readonly InlineGlyph[];
    readonly index: number;
    readonly lastInlineOffset: number;
    readonly whiteSpace: WhitespaceValue;
    readonly letterSpacing: number;
    readonly breakOn: string;
    readonly innerWidth: number;
}
export declare function collapseWhitespaceOnString(rawText: string, whiteSpace: WhitespaceValue): string;
export declare function newlineBreakability(whiteSpace: WhitespaceValue): LineBreakKindValue;
export declare function shouldBreak(params: ShouldBreakParams): boolean;
export declare function collapseWhitespaceOnInlines(line: readonly InlineGlyph[], whiteSpace: WhitespaceValue): number;
