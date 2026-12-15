import { type Matrix4, Plane } from 'three';
import type { ResolvedSpacing } from '../core/types';
export interface ClippingHostNode {
    readonly parentUI: ClippingHostNode | null;
    readonly matrixWorld: Matrix4;
    getWidth(): number;
    getHeight(): number;
    getResolvedPadding(): ResolvedSpacing;
    getHiddenOverflow(): boolean;
    getLocalClippingPlanes(): readonly Plane[];
}
export declare class ClippingController {
    private readonly planePool;
    private readonly collectedPlanes;
    updateLocalPlanes(host: ClippingHostNode): readonly Plane[];
    collectPlanes(host: ClippingHostNode): Plane[];
}
