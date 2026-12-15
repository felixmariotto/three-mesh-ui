import { Mesh } from 'three';
import type { BuildTextMeshParams, GlyphDimensions, KerningLookupParams, MeasureGlyphParams, TextRenderer, UpdateTextMeshParams } from './text-renderer.interface';
export declare class MSDFTextRenderer implements TextRenderer {
    readonly type: "MSDF";
    measureGlyph(params: MeasureGlyphParams): GlyphDimensions;
    getKerning(params: KerningLookupParams): number;
    buildMesh(params: BuildTextMeshParams): Mesh;
    updateMesh(params: UpdateTextMeshParams): boolean;
}
