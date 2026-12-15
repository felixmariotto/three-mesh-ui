import { DEFAULT_INLINE_BLOCK_SIZE } from '../core/constants'
import { LineBreakKind } from '../layout/constants'
import type { InlineGlyph } from '../layout/types'
import { Block, type BlockOptions } from './block'

export type InlineBlockOptions = BlockOptions

export class InlineBlock extends Block {
  override readonly isBlock = false
  override readonly isInlineBlock = true
  override readonly isInline = true
  override readonly isBoxComponent = false

  inlines: InlineGlyph[] | null = null

  constructor(options?: InlineBlockOptions) {
    super(options?.context ? { context: options.context } : undefined)
    this.set(options)
  }

  override parseParams(): void {
    const localWidth = this.styles.getLocal('width')
    const localHeight = this.styles.getLocal('height')

    if (!localWidth) {
      console.warn(
        `inlineBlock has no width. Set to ${DEFAULT_INLINE_BLOCK_SIZE} by default`,
      )
    }

    if (!localHeight) {
      console.warn(
        `inlineBlock has no height. Set to ${DEFAULT_INLINE_BLOCK_SIZE} by default`,
      )
    }

    this.inlines = [
      {
        width: localWidth ?? DEFAULT_INLINE_BLOCK_SIZE,
        height: localHeight ?? DEFAULT_INLINE_BLOCK_SIZE,
        anchor: 0,
        offsetX: 0,
        offsetY: 0,
        lineBreak: LineBreakKind.POSSIBLE,
      },
    ]
  }

  override updateLayout(): void {
    const width = this.getWidth()
    const height = this.getHeight()

    if (this.inlines && this.inlines.length > 0) {
      const box = this.inlines[0]

      this.position.set(
        box.width / 2 + box.offsetX,
        box.height / 2 + box.offsetY,
        0,
      )
    }

    const depth = this.getParentsNumber()

    this.size.set(width, height)
    this.frame.scale.set(width, height, 1)
    this.materials.updateBackgroundUniforms(this.size)
    this.materials.updateDepthLayer(depth)
    this.frame.renderOrder = depth * 2

    if (this.childrenInlines.length > 0) {
      this.computeInlinesPosition()
    }

    this.computeChildrenPosition()
    this.position.z = this.getOffset()
  }

  override updateInner(): void {
    this.position.z = this.getOffset()
    this.materials.updateBackgroundUniforms(this.size)
  }
}
