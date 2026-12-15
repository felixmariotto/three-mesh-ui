import type { Material, Mesh } from 'three';
import type { FontAsset } from '../../core/types';
import type { InlineGlyph } from '../../layout/types';
export interface GlyphDimensions {
    readonly width: number;
    readonly height: number;
    readonly anchor: number;
    readonly xadvance: number;
    readonly xoffset: number;
}
export interface MeasureGlyphParams {
    readonly font: FontAsset;
    readonly fontSize: number;
    readonly glyph: string;
}
export interface KerningLookupParams {
    readonly font: FontAsset;
    readonly glyphPair: string;
}
export interface BuildTextMeshParams {
    readonly inlines: readonly InlineGlyph[];
    readonly font: FontAsset;
    readonly material: Material;
}
export interface UpdateTextMeshParams {
    readonly mesh: Mesh;
    readonly inlines: readonly InlineGlyph[];
    readonly font: FontAsset;
}
export interface TextRenderer {
    readonly type: string;
    measureGlyph(params: MeasureGlyphParams): GlyphDimensions;
    getKerning(params: KerningLookupParams): number;
    buildMesh(params: BuildTextMeshParams): Mesh;
    updateMesh?(params: UpdateTextMeshParams): boolean;
}
