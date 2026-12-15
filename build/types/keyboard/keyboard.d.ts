import { UINode } from '../components/ui-node';
import { type KeymapRegistry } from './keymap-registry';
import type { KeyboardKeyBlock, KeyboardOptions, KeyboardPanelBlock } from './types';
export declare class Keyboard extends UINode {
    readonly isBoxComponent = true;
    currentPanel: number;
    isLowerCase: boolean;
    charsetCount: number;
    keys: KeyboardKeyBlock[];
    panels: KeyboardPanelBlock[];
    constructor(options?: KeyboardOptions, registry?: KeymapRegistry);
    setNextPanel(): void;
    setNextCharset(): void;
    toggleCase(): void;
    parseParams(): void;
    updateLayout(): void;
    updateInner(): void;
    private buildPanel;
    private buildRow;
    private buildKey;
    private resolveIconUrl;
    private refreshKeyLabel;
}
