import { Vector2 } from 'three';
import type { BoxPosition, InlineLinesResult } from '../layout/types';
import { Frame } from '../rendering/frame';
import { MaterialController } from '../rendering/material-controller';
import { UINode, type UINodeOptions } from './ui-node';
export interface BlockOptions extends UINodeOptions {
    readonly width?: number;
    readonly height?: number;
}
export declare class Block extends UINode {
    readonly isBlock: boolean;
    readonly isBoxComponent: boolean;
    readonly size: Vector2;
    readonly materials: MaterialController;
    readonly frame: Frame;
    childrenPos: Map<number, BoxPosition>;
    lines: InlineLinesResult | undefined;
    constructor(options?: BlockOptions);
    getWidth(): number;
    getHeight(): number;
    getInnerWidth(): number;
    getInnerHeight(): number;
    parseParams(): void;
    updateLayout(): void;
    updateInner(): void;
    dispose(): void;
    protected applyPositionFromParent(): void;
    protected computeChildrenPosition(): void;
    protected computeInlinesPosition(): void;
    private toLayoutBoxInputs;
    private toInlineChildSources;
    private applyBestFit;
}
