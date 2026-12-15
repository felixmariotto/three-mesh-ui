import type { InlineGlyph } from '../layout/types';
import { Block, type BlockOptions } from './block';
export type InlineBlockOptions = BlockOptions;
export declare class InlineBlock extends Block {
    readonly isBlock = false;
    readonly isInlineBlock = true;
    readonly isInline = true;
    readonly isBoxComponent = false;
    inlines: InlineGlyph[] | null;
    constructor(options?: InlineBlockOptions);
    parseParams(): void;
    updateLayout(): void;
    updateInner(): void;
}
