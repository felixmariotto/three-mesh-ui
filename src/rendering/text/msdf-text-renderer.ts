import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  Mesh,
  Sphere,
} from 'three'
import {
  DEFAULT_GLYPH_HEIGHT_RATIO,
  DEFAULT_GLYPH_WIDTH_DIVISOR,
  TextType,
} from '../../core/constants'
import type { FontAsset } from '../../core/types'
import type { InlineGlyph } from '../../layout/types'
import type {
  BuildTextMeshParams,
  GlyphDimensions,
  KerningLookupParams,
  MeasureGlyphParams,
  TextRenderer,
  UpdateTextMeshParams,
} from './text-renderer.interface'

const VERTICES_PER_GLYPH = 4
const INDICES_PER_GLYPH = 6
const POSITION_COMPONENTS = 3
const UV_COMPONENTS = 2
const MAX_UINT16_VERTEX = 65535
const WHITESPACE_REGEX = /\s/

interface PopulateBuffersParams {
  readonly geometry: BufferGeometry
  readonly inlines: readonly InlineGlyph[]
  readonly font: FontAsset
  readonly positions: Float32Array
  readonly uvs: Float32Array
}

function countVisibleGlyphs(params: {
  readonly inlines: readonly InlineGlyph[]
  readonly font: FontAsset
}): number {
  const { inlines, font } = params

  let count = 0

  for (const inline of inlines) {
    const char = inline.glyph ?? ''

    if (char.length === 0 || WHITESPACE_REGEX.test(char)) {
      continue
    }

    if (!font.charsByChar.has(char)) {
      console.error(
        `The character '${char}' is not included in the font characters set.`,
      )
      continue
    }

    count += 1
  }

  return count
}

function buildIndexArray(capacityGlyphs: number): Uint16Array | Uint32Array {
  const vertexCount = capacityGlyphs * VERTICES_PER_GLYPH
  const indexCount = capacityGlyphs * INDICES_PER_GLYPH
  const indices =
    vertexCount <= MAX_UINT16_VERTEX
      ? new Uint16Array(indexCount)
      : new Uint32Array(indexCount)

  for (let i = 0; i < capacityGlyphs; i++) {
    const v = i * VERTICES_PER_GLYPH
    const idx = i * INDICES_PER_GLYPH

    indices[idx] = v
    indices[idx + 1] = v + 2
    indices[idx + 2] = v + 1
    indices[idx + 3] = v + 1
    indices[idx + 4] = v + 2
    indices[idx + 5] = v + 3
  }

  return indices
}

function allocateGlyphBuffers(params: {
  readonly geometry: BufferGeometry
  readonly capacityGlyphs: number
}): { readonly positions: Float32Array; readonly uvs: Float32Array } {
  const { geometry, capacityGlyphs } = params
  const vertexCount = capacityGlyphs * VERTICES_PER_GLYPH
  const positions = new Float32Array(vertexCount * POSITION_COMPONENTS)
  const uvs = new Float32Array(vertexCount * UV_COMPONENTS)
  const indices = buildIndexArray(capacityGlyphs)

  geometry.setAttribute(
    'position',
    new BufferAttribute(positions, POSITION_COMPONENTS),
  )
  geometry.setAttribute('uv', new BufferAttribute(uvs, UV_COMPONENTS))
  geometry.setIndex(new BufferAttribute(indices, 1))
  geometry.userData.glyphCapacity = capacityGlyphs

  return { positions, uvs }
}

function populateGlyphBuffers(params: PopulateBuffersParams): number {
  const { geometry, inlines, font, positions, uvs } = params
  const common = font.json.common

  let glyphIndex = 0
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const inline of inlines) {
    const char = inline.glyph ?? ''

    if (char.length === 0 || WHITESPACE_REGEX.test(char)) {
      continue
    }

    const charObj = font.charsByChar.get(char)

    if (!charObj) {
      continue
    }

    const x0 = inline.offsetX
    const y0 = inline.offsetY
    const x1 = x0 + inline.width
    const y1 = y0 + inline.height

    if (x0 < minX) {
      minX = x0
    }

    if (y0 < minY) {
      minY = y0
    }

    if (x1 > maxX) {
      maxX = x1
    }

    if (y1 > maxY) {
      maxY = y1
    }

    const p = glyphIndex * VERTICES_PER_GLYPH * POSITION_COMPONENTS

    // Vertex 0: top-left
    positions[p] = x0
    positions[p + 1] = y1
    positions[p + 2] = 0
    // Vertex 1: top-right
    positions[p + 3] = x1
    positions[p + 4] = y1
    positions[p + 5] = 0
    // Vertex 2: bottom-left
    positions[p + 6] = x0
    positions[p + 7] = y0
    positions[p + 8] = 0
    // Vertex 3: bottom-right
    positions[p + 9] = x1
    positions[p + 10] = y0
    positions[p + 11] = 0

    const xMin = charObj.x / common.scaleW
    const xMax = (charObj.x + charObj.width) / common.scaleW
    const yMin = 1 - (charObj.y + charObj.height) / common.scaleH
    const yMax = 1 - charObj.y / common.scaleH
    const u = glyphIndex * VERTICES_PER_GLYPH * UV_COMPONENTS

    uvs[u] = xMin
    uvs[u + 1] = yMax
    uvs[u + 2] = xMax
    uvs[u + 3] = yMax
    uvs[u + 4] = xMin
    uvs[u + 5] = yMin
    uvs[u + 6] = xMax
    uvs[u + 7] = yMin

    glyphIndex += 1
  }

  if (!geometry.boundingBox) {
    geometry.boundingBox = new Box3()
  }

  if (!geometry.boundingSphere) {
    geometry.boundingSphere = new Sphere()
  }

  if (glyphIndex === 0) {
    geometry.boundingBox.makeEmpty()
    geometry.boundingSphere.makeEmpty()
  } else {
    geometry.boundingBox.min.set(minX, minY, 0)
    geometry.boundingBox.max.set(maxX, maxY, 0)
    geometry.boundingBox.getBoundingSphere(geometry.boundingSphere)
  }

  geometry.setDrawRange(0, glyphIndex * INDICES_PER_GLYPH)

  return glyphIndex
}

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
    const geometry = new BufferGeometry()
    const visibleCount = countVisibleGlyphs({ inlines, font })
    const { positions, uvs } = allocateGlyphBuffers({
      geometry,
      capacityGlyphs: visibleCount,
    })

    populateGlyphBuffers({
      geometry,
      inlines,
      font,
      positions,
      uvs,
    })

    return new Mesh(geometry, material)
  }

  updateMesh(params: UpdateTextMeshParams): boolean {
    const { mesh, inlines, font } = params
    const geometry = mesh.geometry

    if (typeof geometry.userData.glyphCapacity !== 'number') {
      return false
    }

    const currentCapacity = geometry.userData.glyphCapacity as number
    const visibleCount = countVisibleGlyphs({ inlines, font })

    if (visibleCount === 0) {
      geometry.setDrawRange(0, 0)

      if (!geometry.boundingBox) {
        geometry.boundingBox = new Box3()
      }

      if (!geometry.boundingSphere) {
        geometry.boundingSphere = new Sphere()
      }

      geometry.boundingBox.makeEmpty()
      geometry.boundingSphere.makeEmpty()

      return true
    }

    if (visibleCount <= currentCapacity) {
      const posAttr = geometry.getAttribute('position') as BufferAttribute
      const uvAttr = geometry.getAttribute('uv') as BufferAttribute

      populateGlyphBuffers({
        geometry,
        inlines,
        font,
        positions: posAttr.array as Float32Array,
        uvs: uvAttr.array as Float32Array,
      })

      posAttr.needsUpdate = true
      uvAttr.needsUpdate = true

      return true
    }

    const nextCapacity = Math.max(visibleCount, currentCapacity * 2)
    const { positions, uvs } = allocateGlyphBuffers({
      geometry,
      capacityGlyphs: nextCapacity,
    })

    populateGlyphBuffers({
      geometry,
      inlines,
      font,
      positions,
      uvs,
    })

    return true
  }
}
