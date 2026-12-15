import { type Plane, ShaderMaterial, type Texture, Vector2 } from 'three';
import type { StyleStore } from '../core/style-store';
import type { Disposable, FontAsset } from '../core/types';
export declare class MaterialController implements Disposable {
    private readonly styles;
    private backgroundMaterial;
    private textMaterial;
    private readonly backgroundUniforms;
    private readonly textUniforms;
    constructor(styles: StyleStore);
    getBackgroundMaterial(): ShaderMaterial;
    getTextMaterial(): ShaderMaterial;
    updateDepthLayer(depth: number): void;
    updateBackgroundUniforms(size: Vector2): void;
    updateTextUniforms(params: {
        readonly fontTexture: Texture | null;
        readonly fontAsset: FontAsset | null;
    }): void;
    setClippingPlanes(planes: Plane[]): void;
    dispose(): void;
}
