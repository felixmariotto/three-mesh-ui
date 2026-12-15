import type { Block, BlockOptions } from '../components/block';
export interface KeyCharVariant {
    readonly lowerCase?: string;
    readonly upperCase?: string;
    readonly icon?: string;
}
export interface KeyItemDefinition {
    readonly width: number;
    readonly command?: string;
    readonly chars: readonly KeyCharVariant[];
    input?: string;
}
export type KeymapRow = readonly KeyItemDefinition[];
export type KeymapPanel = readonly KeymapRow[];
export type KeymapDefinition = readonly KeymapPanel[];
export interface KeymapEntry {
    readonly layout: KeymapDefinition;
    readonly charsetCount: number;
}
export interface KeyboardPanelBlock extends Block {
    charset: number;
}
export interface KeyboardKeyBlock extends Block {
    type: string;
    info: KeyItemDefinition & {
        input: string;
    };
    panel: KeyboardPanelBlock;
}
export interface KeyboardOptions extends BlockOptions {
    readonly language?: string;
    readonly backspaceTexture?: string;
    readonly shiftTexture?: string;
    readonly enterTexture?: string;
}
