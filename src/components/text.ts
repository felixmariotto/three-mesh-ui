import type { Mesh } from 'three'
import { FontKerning } from '../core/constants'
import { LineBreakKind, Whitespace } from '../layout/constants'
import type { InlineGlyph } from '../layout/types'
import {
  collapseWhitespaceOnString,
  newlineBreakability,
} from '../layout/whitespace'
import { MaterialController } from '../rendering/material-controller'
import { UINode, type UINodeOptions } from './ui-node'

export interface TextOptions extends UINodeOptions {
  readonly content?: string
}

export class Text extends UINode {
  override readonly isText = true
  override readonly isInline = true

  readonly materials: MaterialController
  inlines: InlineGlyph[] | null = null
  fitFontSize: number | undefined = undefined
  textContent: Mesh | null = null
  private activeTextType: string | null = null

  constructor(options?: TextOptions) {
    super(options)
    this.materials = new MaterialController(this.styles)
    this.set(options)
  }

  parseParams(): void {
    this.calculateInlines(this.fitFontSize ?? this.getFontSize())
  }

  updateLayout(): void {
    const font = this.getFontAsset()
    const textType = this.getTextType()
    const renderer = this.context.textRenderers.get(textType)

    if (this.inlines && font && renderer) {
      const canReuse =
        this.textContent !== null
        && this.activeTextType === textType
        && typeof renderer.updateMesh === 'function'

      let reused = false

      if (canReuse && this.textContent && renderer.updateMesh) {
        reused = renderer.updateMesh({
          mesh: this.textContent,
          inlines: this.inlines,
          font,
        })
      }

      if (!reused) {
        this.disposeTextMesh()

        const mesh = renderer.buildMesh({
          inlines: this.inlines,
          font,
          material: this.materials.getTextMaterial(),
        })

        mesh.onBeforeRender = () => {
          this.materials.setClippingPlanes(this.getClippingPlanes())
        }

        this.textContent = mesh
        this.activeTextType = textType
        this.add(mesh)
      }

      if (this.textContent) {
        const depth = this.getParentsNumber()

        this.textContent.renderOrder = depth * 2 + 1
        this.materials.updateDepthLayer(depth)
        this.materials.updateTextUniforms({
          fontTexture: this.getFontTexture(),
          fontAsset: font,
        })
      }
    } else if (
      this.textContent !== null
      && this.activeTextType === textType
      && font
      && renderer?.updateMesh
    ) {
      renderer.updateMesh({
        mesh: this.textContent,
        inlines: [],
        font,
      })
    } else {
      this.disposeTextMesh()
    }

    this.position.z = this.getOffset()
  }

  updateInner(): void {
    this.position.z = this.getOffset()

    if (this.textContent) {
      this.materials.updateTextUniforms({
        fontTexture: this.getFontTexture(),
        fontAsset: this.getFontAsset(),
      })
    }
  }

  calculateInlines(fontSize: number): void {
    const rawContent = this.content
    const font = this.getFontAsset()
    const breakChars = this.getBreakOn()
    const textType = this.getTextType()
    const whiteSpace = this.getWhiteSpace()

    if (!font) {
      if (!this.context.fonts.getFontOf(this)) {
        console.warn('no font was found')
      }

      return
    }

    if (!rawContent) {
      this.inlines = null

      return
    }

    const renderer = this.context.textRenderers.get(textType)

    if (!renderer) {
      console.error(`'${textType}' is not a supported text type.`)

      return
    }

    const processedContent = collapseWhitespaceOnString(rawContent, whiteSpace)
    const chars = Array.from(processedContent)
    const scaleMult = fontSize / font.json.info.size
    const lineHeight = font.json.common.lineHeight * scaleMult
    const lineBase = font.json.common.base * scaleMult
    const glyphInfos: InlineGlyph[] = chars.map((glyph) => {
      const dimensions = renderer.measureGlyph({ font, fontSize, glyph })

      let lineBreak = null

      if (whiteSpace !== Whitespace.NOWRAP) {
        if (breakChars.includes(glyph) || glyph.match(/\s/g)) {
          lineBreak = LineBreakKind.POSSIBLE
        }
      }

      if (glyph.match(/\n/g)) {
        lineBreak = newlineBreakability(whiteSpace)
      }

      return {
        height: dimensions.height,
        width: dimensions.width,
        anchor: dimensions.anchor,
        xadvance: dimensions.xadvance,
        xoffset: dimensions.xoffset,
        offsetX: 0,
        offsetY: 0,
        lineBreak,
        glyph,
        fontSize,
        lineHeight,
        lineBase,
      }
    })

    if (this.getFontKerning() !== FontKerning.NONE) {
      for (let i = 1; i < glyphInfos.length; i++) {
        const glyphInfo = glyphInfos[i]
        const prevGlyph = glyphInfos[i - 1].glyph ?? ''
        const currentGlyph = glyphInfo.glyph ?? ''
        const kerning = renderer.getKerning({
          font,
          glyphPair: prevGlyph + currentGlyph,
        })

        glyphInfo.kerning = kerning * scaleMult
      }
    }

    this.inlines = glyphInfos
  }

  override dispose(): void {
    this.disposeTextMesh()
    super.dispose()
    this.materials.dispose()
  }

  private disposeTextMesh(): void {
    if (!this.textContent) {
      return
    }

    this.remove(this.textContent)
    this.textContent.geometry.dispose()
    this.textContent = null
    this.activeTextType = null
  }
}
