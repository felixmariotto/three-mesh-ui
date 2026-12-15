import { type Material, Mesh, PlaneGeometry } from 'three';
export declare function getSharedFrameGeometry(): PlaneGeometry;
export declare function isSharedGeometry(geometry: unknown): boolean;
export declare function disposeSharedFrameGeometry(): void;
export declare class Frame extends Mesh {
    constructor(material: Material);
}
