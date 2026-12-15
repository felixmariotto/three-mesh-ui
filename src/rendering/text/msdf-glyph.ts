import { PlaneGeometry } from 'three'
import type { FontAsset } from '../../core/types'
import type { InlineGlyph } from '../../layout/types'

const UV_CORNERS = 4

export class MSDFGlyph extends PlaneGeometry {
  constructor(inline: InlineGlyph, font: FontAsset) {
    const char = inline.glyph ?? ''
    const fontSize = inline.fontSize ?? 0

    super(inline.width, inline.height)

    if (char.match(/\s/g) === null) {
      if (!font.charsByChar.has(char)) {
        console.error(
          `The character '${char}' is not included in the font characters set.`,
        )
      }

      this.mapUVs(font, char)
      this.transformGeometry(inline)
    } else {
      this.nullifyUVs()
      this.scale(0, 0, 1)
      this.translate(0, fontSize / 2, 0)
    }
  }

  private mapUVs(font: FontAsset, char: string): void {
    const charObj = font.charsByChar.get(char)

    if (!charObj) {
      this.nullifyUVs()

      return
    }

    const common = font.json.common
    const xMin = charObj.x / common.scaleW
    const xMax = (charObj.x + charObj.width) / common.scaleW
    const yMin = 1 - (charObj.y + charObj.height) / common.scaleH
    const yMax = 1 - charObj.y / common.scaleH
    const uvAttribute = this.attributes.uv
    const coords: readonly [number, number][] = [
      [xMin, yMax],
      [xMax, yMax],
      [xMin, yMin],
      [xMax, yMin],
    ]

    for (let i = 0; i < Math.min(uvAttribute.count, UV_CORNERS); i++) {
      const [u, v] = coords[i]

      uvAttribute.setXY(i, u, v)
    }
  }

  private nullifyUVs(): void {
    const uvAttribute = this.attributes.uv

    for (let i = 0; i < uvAttribute.count; i++) {
      uvAttribute.setXY(i, 0, 0)
    }
  }

  private transformGeometry(inline: InlineGlyph): void {
    this.translate(inline.width / 2, inline.height / 2, 0)
  }
}
