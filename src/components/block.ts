import { Vector2 } from 'three'
import { BestFit } from '../core/constants'
import {
  computeBlockChildrenLayout,
  computeGapTotal,
  getHighestChildSide,
  sumChildrenSide,
} from '../layout/block-layout'
import { ContentDirection } from '../layout/constants'
import {
  computeBestFit,
  computeInlineLines,
  computeInlinesLayout,
} from '../layout/inline-layout'
import type {
  BoxPosition,
  InlineChildSource,
  InlineGlyph,
  InlineLinesResult,
  LayoutBoxInput,
} from '../layout/types'
import { Frame } from '../rendering/frame'
import { MaterialController } from '../rendering/material-controller'
import { UINode, type UINodeOptions } from './ui-node'

export interface BlockOptions extends UINodeOptions {
  readonly width?: number
  readonly height?: number
}

interface InlineMeasurableChild extends UINode {
  inlines: InlineGlyph[] | null
  fitFontSize?: number
  calculateInlines?(fontSize: number): void
}

export class Block extends UINode {
  override readonly isBlock: boolean = true
  override readonly isBoxComponent: boolean = true

  readonly size = new Vector2(1, 1)
  readonly materials: MaterialController
  readonly frame: Frame

  childrenPos = new Map<number, BoxPosition>()
  lines: InlineLinesResult | undefined = undefined

  constructor(options?: BlockOptions) {
    super(options)
    this.materials = new MaterialController(this.styles)
    this.frame = new Frame(this.materials.getBackgroundMaterial())
    this.frame.onBeforeRender = () => {
      this.materials.setClippingPlanes(this.getClippingPlanes())
    }

    this.add(this.frame)
    this.set(options)
  }

  override getWidth(): number {
    const localWidth = this.styles.getLocal('width')

    if (localWidth !== undefined) {
      return localWidth
    }

    const pad = this.getResolvedPadding()

    return this.getInnerWidth() + pad.left + pad.right
  }

  override getHeight(): number {
    const localHeight = this.styles.getLocal('height')

    if (localHeight !== undefined) {
      return localHeight
    }

    const pad = this.getResolvedPadding()

    return this.getInnerHeight() + pad.top + pad.bottom
  }

  getInnerWidth(): number {
    const direction = this.getContentDirection()
    const isRow =
      direction === ContentDirection.ROW
      || direction === ContentDirection.ROW_REVERSE
    const localWidth = this.styles.getLocal('width')
    const boxChildren = this.toLayoutBoxInputs()

    if (isRow) {
      if (localWidth !== undefined) {
        const pad = this.getResolvedPadding()

        return localWidth - pad.left - pad.right
      }

      return (
        sumChildrenSide(boxChildren, 'width')
        + computeGapTotal(boxChildren.length, this.getGap())
      )
    }

    return getHighestChildSide(boxChildren, 'width')
  }

  getInnerHeight(): number {
    const direction = this.getContentDirection()
    const isRow =
      direction === ContentDirection.ROW
      || direction === ContentDirection.ROW_REVERSE
    const localHeight = this.styles.getLocal('height')
    const boxChildren = this.toLayoutBoxInputs()

    if (isRow) {
      return getHighestChildSide(boxChildren, 'height')
    }

    if (localHeight !== undefined) {
      const pad = this.getResolvedPadding()

      return localHeight - pad.top - pad.bottom
    }

    return (
      sumChildrenSide(boxChildren, 'height')
      + computeGapTotal(boxChildren.length, this.getGap())
    )
  }

  parseParams(): void {
    const bestFit = this.getBestFit()
    const inlineChildren = this.childrenInlines as InlineMeasurableChild[]

    if (bestFit !== BestFit.NONE && this.childrenTexts.length > 0) {
      this.applyBestFit(bestFit, inlineChildren)
    } else {
      for (const child of this.childrenTexts as InlineMeasurableChild[]) {
        child.fitFontSize = undefined
      }
    }
  }

  updateLayout(): void {
    const width = this.getWidth()
    const height = this.getHeight()

    if (!width || !height) {
      console.warn(
        'Block got no dimension from its parameters or from children parameters',
      )

      return
    }

    const depth = this.getParentsNumber()

    this.size.set(width, height)
    this.frame.scale.set(width, height, 1)
    this.materials.updateBackgroundUniforms(this.size)
    this.materials.updateDepthLayer(depth)
    this.frame.renderOrder = depth * 2

    if (this.autoLayout) {
      this.applyPositionFromParent()
    }

    if (this.childrenInlines.length > 0) {
      this.computeInlinesPosition()
    }

    this.computeChildrenPosition()

    if (this.parentUI) {
      this.position.z = this.getOffset()
    }
  }

  updateInner(): void {
    if (this.parentUI) {
      this.position.z = this.getOffset()
    }

    this.materials.updateBackgroundUniforms(this.size)
  }

  override dispose(): void {
    super.dispose()
    this.materials.dispose()
  }

  protected applyPositionFromParent(): void {
    if (this.parentUI instanceof Block) {
      const targetPos = this.parentUI.childrenPos.get(this.id)

      if (targetPos) {
        this.position.x = targetPos.x
        this.position.y = targetPos.y
      }
    }
  }

  protected computeChildrenPosition(): void {
    if (this.childrenBoxes.length === 0) {
      this.childrenPos.clear()

      return
    }

    this.childrenPos = computeBlockChildrenLayout({
      containerWidth: this.getWidth(),
      containerHeight: this.getHeight(),
      padding: this.getPadding(),
      gap: this.getGap(),
      contentDirection: this.getContentDirection(),
      justifyContent: this.getJustifyContent(),
      alignItems: this.getAlignItems(),
      children: this.toLayoutBoxInputs(),
    })
  }

  protected computeInlinesPosition(): void {
    const pad = this.getResolvedPadding()
    const innerWidth = this.getWidth() - pad.left - pad.right
    const innerHeight = this.getHeight() - pad.top - pad.bottom
    const lines = computeInlinesLayout({
      innerWidth,
      innerHeight,
      interLine: this.getInterLine(),
      justifyContent: this.getJustifyContent(),
      textAlign: this.getTextAlign(),
      whiteSpace: this.getWhiteSpace(),
      children: this.toInlineChildSources(),
    })
    const shiftX = (pad.left - pad.right) / 2
    const shiftY = (pad.bottom - pad.top) / 2

    if (shiftX !== 0 || shiftY !== 0) {
      for (const line of lines) {
        line.x += shiftX
        line.y += shiftY

        for (const inline of line) {
          inline.offsetX += shiftX
          inline.offsetY += shiftY
        }
      }
    }

    this.lines = lines
  }

  private toLayoutBoxInputs(): LayoutBoxInput[] {
    return this.childrenBoxes.map((child) => ({
      id: child.id,
      width: child.getWidth(),
      height: child.getHeight(),
      margin: child.margin,
    }))
  }

  private toInlineChildSources(): InlineChildSource[] {
    const inlineChildren = this.childrenInlines as InlineMeasurableChild[]

    return inlineChildren.map((child) => ({
      isText: child.isText,
      isInlineBlock: child.isInlineBlock,
      inlines: child.inlines,
      fontSize: child.fitFontSize ?? child.getFontSize(),
      letterSpacing: child.getLetterSpacing(),
      whiteSpace: child.getWhiteSpace(),
      breakOn: child.getBreakOn(),
    }))
  }

  private applyBestFit(
    mode: typeof BestFit[keyof typeof BestFit],
    inlineChildren: InlineMeasurableChild[],
  ): void {
    const firstText = inlineChildren.find((child) => child.isText)

    if (!firstText) {
      return
    }

    const pad = this.getResolvedPadding()
    const innerWidth = this.getWidth() - pad.left - pad.right
    const innerHeight = this.getHeight() - pad.top - pad.bottom
    const initialMultiplier = firstText.fitFontSize
      ? firstText.fitFontSize / firstText.getFontSize()
      : 1

    computeBestFit({
      mode,
      innerHeight,
      initialMultiplier,
      measureHeight: (multiplier) => {
        for (const child of inlineChildren) {
          if (child.isInlineBlock || !child.calculateInlines) {
            continue
          }

          child.fitFontSize = child.getFontSize() * multiplier
          child.calculateInlines(child.fitFontSize)
        }

        const lines = computeInlineLines({
          innerWidth,
          interLine: this.getInterLine(),
          whiteSpace: this.getWhiteSpace(),
          children: this.toInlineChildSources(),
        })

        return Math.abs(lines.height)
      },
      resetToBaseSize: () => {
        for (const child of inlineChildren) {
          if (child.isInlineBlock) {
            continue
          }

          child.fitFontSize = child.getFontSize()
        }
      },
    })
  }
}
