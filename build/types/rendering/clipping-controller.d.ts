import { type Matrix4, Plane } from 'three';
export interface ClippingHostNode {
    readonly isBlock: boolean;
    readonly parentUI: ClippingHostNode | null;
    readonly matrixWorld: Matrix4;
    getWidth(): number;
    getHeight(): number;
    getPadding(): number;
    getHiddenOverflow(): boolean;
    getLocalClippingPlanes(): readonly Plane[];
}
export declare class ClippingController {
    private readonly planePool;
    private readonly collectedPlanes;
    updateLocalPlanes(host: ClippingHostNode): readonly Plane[];
    collectPlanes(host: ClippingHostNode): Plane[];
}
