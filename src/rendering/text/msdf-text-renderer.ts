import { BufferGeometry, Mesh } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {
  DEFAULT_GLYPH_HEIGHT_RATIO,
  DEFAULT_GLYPH_WIDTH_DIVISOR,
  TextType,
} from '../../core/constants'
import { MSDFGlyph } from './msdf-glyph'
import type {
  BuildTextMeshParams,
  GlyphDimensions,
  KerningLookupParams,
  MeasureGlyphParams,
  TextRenderer,
} from './text-renderer.interface'

export class MSDFTextRenderer implements TextRenderer {
  readonly type = TextType.MSDF

  measureGlyph(params: MeasureGlyphParams): GlyphDimensions {
    const { font, fontSize, glyph } = params
    const scaleMult = fontSize / font.json.info.size
    const charObj = font.charsByChar.get(glyph)

    let width = charObj
      ? charObj.width * scaleMult
      : fontSize / DEFAULT_GLYPH_WIDTH_DIVISOR
    let height = charObj ? charObj.height * scaleMult : 0

    if (width === 0) {
      width = charObj ? charObj.xadvance * scaleMult : fontSize
    }

    if (height === 0) {
      height = fontSize * DEFAULT_GLYPH_HEIGHT_RATIO
    }

    if (glyph === '\n') {
      width = 0
    }

    const xadvance = charObj ? charObj.xadvance * scaleMult : width
    const xoffset = charObj ? charObj.xoffset * scaleMult : 0
    const anchor = charObj ? charObj.yoffset * scaleMult : 0

    return {
      width,
      height,
      anchor,
      xadvance,
      xoffset,
    }
  }

  getKerning(params: KerningLookupParams): number {
    const { font, glyphPair } = params

    return font.kernings.get(glyphPair) ?? 0
  }

  buildMesh(params: BuildTextMeshParams): Mesh {
    const { inlines, font, material } = params
    const geometries: BufferGeometry[] = []

    for (const inline of inlines) {
      const glyphGeometry = new MSDFGlyph(inline, font)

      glyphGeometry.translate(inline.offsetX, inline.offsetY, 0)
      geometries.push(glyphGeometry)
    }

    const merged =
      geometries.length > 0
        ? mergeGeometries(geometries)
        : new BufferGeometry()

    for (const geom of geometries) {
      geom.dispose()
    }

    return new Mesh(merged, material)
  }
}
