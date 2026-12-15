import { PlaneGeometry } from 'three';
import type { FontAsset } from '../../core/types';
import type { InlineGlyph } from '../../layout/types';
export declare class MSDFGlyph extends PlaneGeometry {
    constructor(inline: InlineGlyph, font: FontAsset);
    private mapUVs;
    private nullifyUVs;
    private transformGeometry;
}
