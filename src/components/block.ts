import { Vector2 } from 'three'
import { BestFit, DirtyFlag } from '../core/constants'
import type { ResolvedSpacing } from '../core/types'
import {
  clampDimension,
  computeBlockChildrenLayout,
  computeGapTotal,
  measureWrappedBlockSize,
} from '../layout/block-layout'
import {
  AlignItems,
  ContentDirection,
  Display,
  FlexWrap,
  JustifyContent,
  type AlignSelfValue,
  type JustifySelfValue,
} from '../layout/constants'
import {
  computeGridChildrenLayout,
  measureGridSize,
} from '../layout/grid-layout'
import {
  computeBestFit,
  computeInlineLines,
  computeInlinesLayout,
} from '../layout/inline-layout'
import type {
  BoxPosition,
  GridPlacementValue,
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

interface MutableLayoutBoxInput {
  id: number
  width: number
  height: number
  margin: ResolvedSpacing
  hasExplicitWidth: boolean
  hasExplicitHeight: boolean
  minWidth?: number
  maxWidth?: number
  minHeight?: number
  maxHeight?: number
  flexGrow?: number
  flexShrink?: number
  alignSelf?: AlignSelfValue
  gridColumn?: GridPlacementValue
  gridRow?: GridPlacementValue
  justifySelf?: JustifySelfValue
}

interface AnonymousInlineRun {
  readonly id: number
  readonly children: InlineMeasurableChild[]
  width: number
  height: number
}

const ZERO_SPACING: ResolvedSpacing = Object.freeze({
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
})

export class Block extends UINode {
  override readonly isBlock: boolean = true
  override readonly isBoxComponent: boolean = true

  readonly size = new Vector2(1, 1)
  readonly materials: MaterialController
  readonly frame: Frame

  override childrenPos = new Map<number, BoxPosition>()
  lines: InlineLinesResult | undefined = undefined

  private readonly layoutBoxInputsBuffer: MutableLayoutBoxInput[] = []
  private anonymousRuns: AnonymousInlineRun[] = []
  private anonymousRunsMeasuredWidth = -1
  private lastBestFitWidth = -1
  private lastBestFitHeight = -1

  constructor(options?: BlockOptions) {
    super(options)
    this.materials = new MaterialController(this.styles)
    this.frame = new Frame(this.materials.getBackgroundMaterial())
    this.frame.onBeforeRender = () => {
      this.materials.setClippingPlanes(this.getClippingPlanes())
    }

    this.add(this.frame)
    this.set(options)
    this.requestUpdate(DirtyFlag.Layout)
  }

  override getWidth(): number {
    if (
      this.hasLayoutSize
      && !this.context.scheduler.hasPendingFlag(this.id, DirtyFlag.Layout)
    ) {
      return this.layoutWidth
    }

    const localWidth = this.styles.getLocal('width')
    const minW = this.styles.getLocal('minWidth')
    const maxW = this.styles.getLocal('maxWidth')

    if (localWidth !== undefined) {
      return clampDimension({ value: localWidth, min: minW, max: maxW })
    }

    const pad = this.getResolvedPadding()
    const padX = pad.left + pad.right

    if (this.childrenBoxes.length > 0 && this.childrenInlines.length > 0) {
      const mixedWidth = this.measureMixedContentSize(false).width

      return clampDimension({
        value: mixedWidth + padX,
        min: minW,
        max: maxW,
      })
    }

    if (this.childrenBoxes.length === 0 && this.childrenInlines.length > 0) {
      const inlineWidth = this.measureHomogeneousInlineSize().width

      return clampDimension({
        value: inlineWidth + padX,
        min: minW,
        max: maxW,
      })
    }

    if (this.isGridLayout()) {
      const gridSize = this.measureGridBoxesSize(false)

      return clampDimension({
        value: gridSize.width + padX,
        min: minW,
        max: maxW,
      })
    }

    if (
      this.childrenBoxes.length > 0
      && this.getFlexWrap() !== FlexWrap.NOWRAP
    ) {
      const wrapped = this.measureWrappedBoxesSize(false)

      return clampDimension({
        value: wrapped.width + padX,
        min: minW,
        max: maxW,
      })
    }

    return clampDimension({
      value: this.computeIntrinsicInnerWidth(false) + padX,
      min: minW,
      max: maxW,
    })
  }

  override getHeight(): number {
    if (
      this.hasLayoutSize
      && !this.context.scheduler.hasPendingFlag(this.id, DirtyFlag.Layout)
    ) {
      return this.layoutHeight
    }

    const localHeight = this.styles.getLocal('height')
    const minH = this.styles.getLocal('minHeight')
    const maxH = this.styles.getLocal('maxHeight')

    if (localHeight !== undefined) {
      return clampDimension({ value: localHeight, min: minH, max: maxH })
    }

    const pad = this.getResolvedPadding()
    const padY = pad.top + pad.bottom

    if (this.childrenBoxes.length > 0 && this.childrenInlines.length > 0) {
      const mixedHeight = this.measureMixedContentSize(false).height

      return clampDimension({
        value: mixedHeight + padY,
        min: minH,
        max: maxH,
      })
    }

    if (this.childrenBoxes.length === 0 && this.childrenInlines.length > 0) {
      const inlineHeight = this.measureHomogeneousInlineSize().height

      return clampDimension({
        value: inlineHeight + padY,
        min: minH,
        max: maxH,
      })
    }

    if (this.isGridLayout()) {
      const gridSize = this.measureGridBoxesSize(false)

      return clampDimension({
        value: gridSize.height + padY,
        min: minH,
        max: maxH,
      })
    }

    if (
      this.childrenBoxes.length > 0
      && this.getFlexWrap() !== FlexWrap.NOWRAP
    ) {
      const wrapped = this.measureWrappedBoxesSize(false)

      return clampDimension({
        value: wrapped.height + padY,
        min: minH,
        max: maxH,
      })
    }

    return clampDimension({
      value: this.computeIntrinsicInnerHeight(false) + padY,
      min: minH,
      max: maxH,
    })
  }

  getInnerWidth(): number {
    const direction = this.getContentDirection()
    const isRow =
      direction === ContentDirection.ROW
      || direction === ContentDirection.ROW_REVERSE
    const localWidth = this.styles.getLocal('width')

    if (isRow && localWidth !== undefined) {
      const pad = this.getResolvedPadding()

      return localWidth - pad.left - pad.right
    }

    return this.computeIntrinsicInnerWidth(false)
  }

  getInnerHeight(): number {
    const direction = this.getContentDirection()
    const isRow =
      direction === ContentDirection.ROW
      || direction === ContentDirection.ROW_REVERSE
    const localHeight = this.styles.getLocal('height')

    if (!isRow && localHeight !== undefined) {
      const pad = this.getResolvedPadding()

      return localHeight - pad.top - pad.bottom
    }

    return this.computeIntrinsicInnerHeight(false)
  }

  override measureLayout(): void {
    const localWidth = this.styles.getLocal('width')
    const localHeight = this.styles.getLocal('height')
    const minW = this.styles.getLocal('minWidth')
    const maxW = this.styles.getLocal('maxWidth')
    const minH = this.styles.getLocal('minHeight')
    const maxH = this.styles.getLocal('maxHeight')
    const pad = this.getResolvedPadding()
    const padX = pad.left + pad.right
    const padY = pad.top + pad.bottom

    let rawWidth: number
    let rawHeight: number

    if (
      this.childrenBoxes.length > 0
      && this.childrenInlines.length > 0
    ) {
      const mixedSize = this.measureMixedContentSize(true)

      rawWidth = localWidth ?? (mixedSize.width + padX)
      rawHeight = localHeight ?? (mixedSize.height + padY)
    } else if (localWidth !== undefined && localHeight !== undefined) {
      this.anonymousRuns.length = 0
      this.anonymousRunsMeasuredWidth = -1
      rawWidth = localWidth
      rawHeight = localHeight
    } else if (
      this.childrenBoxes.length === 0
      && this.childrenInlines.length > 0
    ) {
      this.anonymousRuns.length = 0
      this.anonymousRunsMeasuredWidth = -1

      const inlineSize = this.measureHomogeneousInlineSize()

      rawWidth = localWidth ?? (inlineSize.width + padX)
      rawHeight = localHeight ?? (inlineSize.height + padY)
    } else if (this.isGridLayout()) {
      this.anonymousRuns.length = 0
      this.anonymousRunsMeasuredWidth = -1

      const gridSize = this.measureGridBoxesSize(true)

      rawWidth = localWidth ?? (gridSize.width + padX)
      rawHeight = localHeight ?? (gridSize.height + padY)
    } else if (
      this.childrenBoxes.length > 0
      && this.getFlexWrap() !== FlexWrap.NOWRAP
    ) {
      this.anonymousRuns.length = 0
      this.anonymousRunsMeasuredWidth = -1

      const wrapped = this.measureWrappedBoxesSize(true)

      rawWidth = localWidth ?? (wrapped.width + padX)
      rawHeight = localHeight ?? (wrapped.height + padY)
    } else {
      this.anonymousRuns.length = 0
      this.anonymousRunsMeasuredWidth = -1
      rawWidth =
        localWidth !== undefined
          ? localWidth
          : this.computeIntrinsicInnerWidth(true) + padX
      rawHeight =
        localHeight !== undefined
          ? localHeight
          : this.computeIntrinsicInnerHeight(true) + padY
    }

    this.measuredWidth = clampDimension({
      value: rawWidth,
      min: minW,
      max: maxW,
    })
    this.measuredHeight = clampDimension({
      value: rawHeight,
      min: minH,
      max: maxH,
    })
    this.layoutWidth = this.measuredWidth
    this.layoutHeight = this.measuredHeight
    this.hasLayoutSize = true
  }

  parseParams(): void {
    const bestFit = this.getBestFit()
    const inlineChildren = this.childrenInlines as InlineMeasurableChild[]

    if (bestFit !== BestFit.NONE && this.childrenTexts.length > 0) {
      this.ensureInlineBlocksParsed(inlineChildren)

      const pad = this.getResolvedPadding()
      const innerWidth = this.getWidth() - pad.left - pad.right
      const innerHeight = this.getHeight() - pad.top - pad.bottom

      if (innerWidth > 0 && innerHeight > 0) {
        const applied = this.applyBestFit({
          mode: bestFit,
          inlineChildren,
          innerWidth,
          innerHeight,
        })

        this.lastBestFitWidth = applied ? innerWidth : -1
        this.lastBestFitHeight = applied ? innerHeight : -1

        for (const child of this.childrenTexts) {
          this.context.scheduler.clearPendingFlags(child.id, DirtyFlag.Parse)
        }
      } else {
        this.lastBestFitWidth = -1
        this.lastBestFitHeight = -1
      }
    } else {
      this.lastBestFitWidth = -1
      this.lastBestFitHeight = -1

      for (const child of this.childrenTexts as InlineMeasurableChild[]) {
        if (child.fitFontSize !== undefined) {
          child.fitFontSize = undefined
          child.requestUpdate(DirtyFlag.Parse)
        }
      }
    }
  }

  updateLayout(): void {
    if (!this.hasLayoutSize) {
      this.measureLayout()
    }

    const width = this.layoutWidth
    const height = this.layoutHeight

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

    const bestFit = this.getBestFit()

    let bestFitRanInUpdate = false

    if (bestFit !== BestFit.NONE && this.childrenTexts.length > 0) {
      const pad = this.getResolvedPadding()
      const innerWidth = width - pad.left - pad.right
      const innerHeight = height - pad.top - pad.bottom

      if (
        innerWidth > 0
        && innerHeight > 0
        && (
          innerWidth !== this.lastBestFitWidth
          || innerHeight !== this.lastBestFitHeight
        )
      ) {
        const inlineChildren = this.childrenInlines as InlineMeasurableChild[]

        this.ensureInlineBlocksParsed(inlineChildren)

        const applied = this.applyBestFit({
          mode: bestFit,
          inlineChildren,
          innerWidth,
          innerHeight,
        })

        this.lastBestFitWidth = applied ? innerWidth : -1
        this.lastBestFitHeight = applied ? innerHeight : -1
        bestFitRanInUpdate = applied
      }
    }

    if (
      this.childrenBoxes.length > 0
      && this.childrenInlines.length > 0
    ) {
      this.computeMixedLayout(bestFitRanInUpdate)
    } else {
      if (this.childrenInlines.length > 0) {
        const isStretchedAutoHeight =
          this.styles.getLocal('height') === undefined
          && this.layoutWidth !== this.measuredWidth
          && this.layoutHeight === this.measuredHeight

        if (isStretchedAutoHeight) {
          const pad = this.getResolvedPadding()
          const innerW = Math.max(0, this.layoutWidth - pad.left - pad.right)
          const measuredLines = computeInlineLines({
            innerWidth: innerW,
            interLine: this.getInterLine(),
            whiteSpace: this.getWhiteSpace(),
            children: this.toInlineChildSources(),
          })
          const nextHeight = clampDimension({
            value: Math.abs(measuredLines.height) + pad.top + pad.bottom,
            min: this.styles.getLocal('minHeight'),
            max: this.styles.getLocal('maxHeight'),
          })

          if (nextHeight !== this.layoutHeight && nextHeight > 0) {
            this.layoutHeight = nextHeight
            this.size.set(this.layoutWidth, this.layoutHeight)
            this.frame.scale.set(this.layoutWidth, this.layoutHeight, 1)
            this.materials.updateBackgroundUniforms(this.size)
          }
        }

        this.computeInlinesPosition()
      }

      this.computeChildrenPosition()
    }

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
    this.anonymousRuns.length = 0
    this.anonymousRunsMeasuredWidth = -1
    super.dispose()
    this.materials.dispose()
  }

  protected override onChildrenListsRebuilt(): void {
    this.anonymousRuns.length = 0
    this.anonymousRunsMeasuredWidth = -1
  }

  protected computeChildrenPosition(): void {
    if (this.childrenBoxes.length === 0) {
      this.childrenPos.clear()

      return
    }

    const inputs = this.fillLayoutBoxInputsBuffer(true)

    if (this.isGridLayout()) {
      const gap = this.getGap()

      computeGridChildrenLayout({
        containerWidth: this.layoutWidth,
        containerHeight: this.layoutHeight,
        padding: this.getResolvedPadding(),
        columnGap: this.getColumnGap() ?? gap,
        rowGap: this.getRowGap() ?? gap,
        gridTemplateColumns: this.getGridTemplateColumns(),
        gridTemplateRows: this.getGridTemplateRows(),
        gridAutoColumns: this.getGridAutoColumns(),
        gridAutoRows: this.getGridAutoRows(),
        gridAutoFlow: this.getGridAutoFlow(),
        justifyContent: this.getJustifyContent(),
        alignContent: this.getAlignContent(),
        justifyItems: this.getJustifyItems(),
        alignItems: this.styles.getLocal('alignItems') ?? AlignItems.STRETCH,
        children: inputs,
        out: this.childrenPos,
      })
    } else {
      computeBlockChildrenLayout({
        containerWidth: this.layoutWidth,
        containerHeight: this.layoutHeight,
        padding: this.getResolvedPadding(),
        gap: this.getGap(),
        contentDirection: this.getContentDirection(),
        justifyContent: this.getJustifyContent(),
        alignItems: this.getAlignItems(),
        flexWrap: this.getFlexWrap(),
        children: inputs,
        out: this.childrenPos,
      })
    }

    for (let i = 0; i < this.childrenBoxes.length; i++) {
      const child = this.childrenBoxes[i]
      const slot = this.childrenPos.get(child.id)

      if (slot) {
        child.applyStretchedLayoutSize(slot.width, slot.height)
      }
    }
  }

  protected computeInlinesPosition(): void {
    const pad = this.getResolvedPadding()
    const innerWidth = this.layoutWidth - pad.left - pad.right
    const innerHeight = this.layoutHeight - pad.top - pad.bottom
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

  private computeIntrinsicInnerWidth(useMeasured: boolean): number {
    const direction = this.getContentDirection()
    const isRow =
      direction === ContentDirection.ROW
      || direction === ContentDirection.ROW_REVERSE

    if (isRow) {
      let total = 0

      for (let i = 0; i < this.childrenBoxes.length; i++) {
        const child = this.childrenBoxes[i]
        const margin = child.getResolvedMargin()
        const childW = useMeasured
          ? child.getMeasuredWidth()
          : child.getWidth()

        total += childW + margin.left + margin.right
      }

      return total + computeGapTotal(this.childrenBoxes.length, this.getGap())
    }

    let max = 0

    for (let i = 0; i < this.childrenBoxes.length; i++) {
      const child = this.childrenBoxes[i]
      const margin = child.getResolvedMargin()
      const childW = useMeasured
        ? child.getMeasuredWidth()
        : child.getWidth()
      const candidate = childW + margin.left + margin.right

      if (candidate > max) {
        max = candidate
      }
    }

    return max
  }

  private computeIntrinsicInnerHeight(useMeasured: boolean): number {
    const direction = this.getContentDirection()
    const isRow =
      direction === ContentDirection.ROW
      || direction === ContentDirection.ROW_REVERSE

    if (isRow) {
      let max = 0

      for (let i = 0; i < this.childrenBoxes.length; i++) {
        const child = this.childrenBoxes[i]
        const margin = child.getResolvedMargin()
        const childH = useMeasured
          ? child.getMeasuredHeight()
          : child.getHeight()
        const candidate = childH + margin.top + margin.bottom

        if (candidate > max) {
          max = candidate
        }
      }

      return max
    }

    let total = 0

    for (let i = 0; i < this.childrenBoxes.length; i++) {
      const child = this.childrenBoxes[i]
      const margin = child.getResolvedMargin()
      const childH = useMeasured
        ? child.getMeasuredHeight()
        : child.getHeight()

      total += childH + margin.top + margin.bottom
    }

    return total + computeGapTotal(this.childrenBoxes.length, this.getGap())
  }

  private fillLayoutBoxInputsBuffer(
    useMeasured: boolean,
  ): readonly LayoutBoxInput[] {
    const count = this.childrenBoxes.length
    const buffer = this.layoutBoxInputsBuffer

    buffer.length = count

    for (let i = 0; i < count; i++) {
      const child = this.childrenBoxes[i]
      const margin = child.getResolvedMargin()
      const width = useMeasured ? child.getMeasuredWidth() : child.getWidth()
      const height = useMeasured ? child.getMeasuredHeight() : child.getHeight()
      const hasExplicitWidth = child.styles.getLocal('width') !== undefined
      const hasExplicitHeight = child.styles.getLocal('height') !== undefined
      const minWidth = child.styles.getLocal('minWidth')
      const maxWidth = child.styles.getLocal('maxWidth')
      const minHeight = child.styles.getLocal('minHeight')
      const maxHeight = child.styles.getLocal('maxHeight')
      const flexGrow = child.getFlexGrow()
      const flexShrink = child.getFlexShrink()
      const alignSelf = child.getAlignSelf()
      const gridColumn = child.getGridColumn()
      const gridRow = child.getGridRow()
      const justifySelf = child.getJustifySelf()
      const existing = buffer[i]

      if (existing) {
        existing.id = child.id
        existing.width = width
        existing.height = height
        existing.margin = margin
        existing.hasExplicitWidth = hasExplicitWidth
        existing.hasExplicitHeight = hasExplicitHeight
        existing.minWidth = minWidth
        existing.maxWidth = maxWidth
        existing.minHeight = minHeight
        existing.maxHeight = maxHeight
        existing.flexGrow = flexGrow
        existing.flexShrink = flexShrink
        existing.alignSelf = alignSelf
        existing.gridColumn = gridColumn
        existing.gridRow = gridRow
        existing.justifySelf = justifySelf
      } else {
        buffer[i] = {
          id: child.id,
          width,
          height,
          margin,
          hasExplicitWidth,
          hasExplicitHeight,
          minWidth,
          maxWidth,
          minHeight,
          maxHeight,
          flexGrow,
          flexShrink,
          alignSelf,
          gridColumn,
          gridRow,
          justifySelf,
        }
      }
    }

    return buffer
  }

  private isGridLayout(): boolean {
    return this.getDisplay() === Display.GRID
  }

  private measureGridBoxesSize(useMeasured: boolean): {
    readonly width: number
    readonly height: number
  } {
    const pad = this.getResolvedPadding()
    const gap = this.getGap()
    const inputs = this.fillLayoutBoxInputsBuffer(useMeasured)

    return measureGridSize({
      availableWidth: this.resolveAvailableInlineWidth(),
      availableHeight: this.resolveAvailablePrimaryHeight(pad),
      columnGap: this.getColumnGap() ?? gap,
      rowGap: this.getRowGap() ?? gap,
      gridTemplateColumns: this.getGridTemplateColumns(),
      gridTemplateRows: this.getGridTemplateRows(),
      gridAutoColumns: this.getGridAutoColumns(),
      gridAutoRows: this.getGridAutoRows(),
      gridAutoFlow: this.getGridAutoFlow(),
      children: inputs,
    })
  }

  private measureWrappedBoxesSize(useMeasured: boolean): {
    readonly width: number
    readonly height: number
  } {
    const direction = this.getContentDirection()
    const isRow =
      direction === ContentDirection.ROW
      || direction === ContentDirection.ROW_REVERSE
    const pad = this.getResolvedPadding()
    const maxPrimary = isRow
      ? this.resolveAvailableInlineWidth()
      : this.resolveAvailablePrimaryHeight(pad)
    const inputs = this.fillLayoutBoxInputsBuffer(useMeasured)
    const wrapped = measureWrappedBlockSize({
      children: inputs,
      maxPrimary,
      gap: this.getGap(),
      isRow,
    })

    return isRow
      ? { width: wrapped.primary, height: wrapped.cross }
      : { width: wrapped.cross, height: wrapped.primary }
  }

  private resolveAvailablePrimaryHeight(pad: ResolvedSpacing): number {
    const padY = pad.top + pad.bottom
    const localHeight = this.styles.getLocal('height')
    const minH = this.styles.getLocal('minHeight')
    const maxH = this.styles.getLocal('maxHeight')

    if (localHeight !== undefined) {
      const clampedH = clampDimension({
        value: localHeight,
        min: minH,
        max: maxH,
      })

      return Math.max(0, clampedH - padY)
    }

    if (maxH !== undefined) {
      const effectiveMax = minH !== undefined && minH > maxH ? minH : maxH

      return Math.max(0, effectiveMax - padY)
    }

    return Number.POSITIVE_INFINITY
  }

  private resolveAvailableInlineWidth(): number {
    const pad = this.getResolvedPadding()
    const padX = pad.left + pad.right
    const localWidth = this.styles.getLocal('width')
    const minW = this.styles.getLocal('minWidth')
    const maxW = this.styles.getLocal('maxWidth')

    if (localWidth !== undefined) {
      const clampedW = clampDimension({
        value: localWidth,
        min: minW,
        max: maxW,
      })

      return Math.max(0, clampedW - padX)
    }

    if (maxW !== undefined) {
      const effectiveMax = minW !== undefined && minW > maxW ? minW : maxW

      return Math.max(0, effectiveMax - padX)
    }

    if (!this.parentUI?.isBlock) {
      return Number.POSITIVE_INFINITY
    }

    const parent = this.parentUI as Block
    const parentDir = parent.getContentDirection()
    const isParentFlexColumn =
      !parent.isGridLayout()
      && (
        parentDir === ContentDirection.COLUMN
        || parentDir === ContentDirection.COLUMN_REVERSE
      )

    if (!isParentFlexColumn) {
      return Number.POSITIVE_INFINITY
    }

    const parentAvailW = parent.resolveAvailableInlineWidth()

    if (!Number.isFinite(parentAvailW)) {
      return Number.POSITIVE_INFINITY
    }

    const margin = this.getResolvedMargin()
    const bounded = Math.max(0, parentAvailW - margin.left - margin.right)
    const clampedW = minW !== undefined && bounded < minW ? minW : bounded

    return Math.max(0, clampedW - padX)
  }

  private measureHomogeneousInlineSize(): {
    readonly width: number
    readonly height: number
  } {
    const inlineChildren = this.childrenInlines as InlineMeasurableChild[]

    this.ensureInlineBlocksParsed(inlineChildren)

    const lines = computeInlineLines({
      innerWidth: this.resolveAvailableInlineWidth(),
      interLine: this.getInterLine(),
      whiteSpace: this.getWhiteSpace(),
      children: this.toInlineChildSources(),
    })

    return {
      width: lines.width,
      height: Math.abs(lines.height),
    }
  }

  private measureMixedContentSize(
    useMeasured: boolean,
    explicitInlineWidth?: number,
  ): {
    readonly width: number
    readonly height: number
  } {
    const inlineWidth =
      explicitInlineWidth ?? this.resolveAvailableInlineWidth()
    const runs = this.buildMeasuredMixedRuns(inlineWidth)
    const direction = this.getContentDirection()
    const isRow =
      direction === ContentDirection.ROW
      || direction === ContentDirection.ROW_REVERSE

    if (this.isGridLayout()) {
      const pad = this.getResolvedPadding()
      const gap = this.getGap()
      const inputs = this.fillMixedLayoutInputsBuffer({
        runs,
        useMeasured,
        isRow: false,
      })

      return measureGridSize({
        availableWidth: inlineWidth,
        availableHeight: this.resolveAvailablePrimaryHeight(pad),
        columnGap: this.getColumnGap() ?? gap,
        rowGap: this.getRowGap() ?? gap,
        gridTemplateColumns: this.getGridTemplateColumns(),
        gridTemplateRows: this.getGridTemplateRows(),
        gridAutoColumns: this.getGridAutoColumns(),
        gridAutoRows: this.getGridAutoRows(),
        gridAutoFlow: this.getGridAutoFlow(),
        children: inputs,
      })
    }

    if (this.getFlexWrap() !== FlexWrap.NOWRAP) {
      const pad = this.getResolvedPadding()
      const maxPrimary = isRow
        ? inlineWidth
        : this.resolveAvailablePrimaryHeight(pad)
      const inputs = this.fillMixedLayoutInputsBuffer({
        runs,
        useMeasured,
        isRow,
      })
      const wrapped = measureWrappedBlockSize({
        children: inputs,
        maxPrimary,
        gap: this.getGap(),
        isRow,
      })

      return isRow
        ? { width: wrapped.primary, height: wrapped.cross }
        : { width: wrapped.cross, height: wrapped.primary }
    }

    let totalPrimary = 0
    let maxCross = 0
    let flowCount = 0
    let runIndex = 0
    let inRun = false

    for (let i = 0; i < this.childrenUIs.length; i++) {
      const child = this.childrenUIs[i]

      if (child.isInline) {
        if (!inRun) {
          const run = runs[runIndex++]

          inRun = true
          flowCount += 1

          if (isRow) {
            totalPrimary += run.width

            if (run.height > maxCross) {
              maxCross = run.height
            }
          } else {
            totalPrimary += run.height

            if (run.width > maxCross) {
              maxCross = run.width
            }
          }
        }

        continue
      }

      inRun = false

      if (!child.isBoxComponent) {
        continue
      }

      const margin = child.getResolvedMargin()
      const childW = useMeasured ? child.getMeasuredWidth() : child.getWidth()
      const childH = useMeasured ? child.getMeasuredHeight() : child.getHeight()
      const w = childW + margin.left + margin.right
      const h = childH + margin.top + margin.bottom

      flowCount += 1

      if (isRow) {
        totalPrimary += w

        if (h > maxCross) {
          maxCross = h
        }
      } else {
        totalPrimary += h

        if (w > maxCross) {
          maxCross = w
        }
      }
    }

    totalPrimary += computeGapTotal(flowCount, this.getGap())

    return isRow
      ? { width: totalPrimary, height: maxCross }
      : { width: maxCross, height: totalPrimary }
  }

  private fillMixedLayoutInputsBuffer(params: {
    readonly runs: readonly AnonymousInlineRun[]
    readonly useMeasured: boolean
    readonly isRow: boolean
  }): readonly LayoutBoxInput[] {
    const { runs, useMeasured, isRow } = params
    const buffer = this.layoutBoxInputsBuffer

    let bufferIndex = 0
    let runIndex = 0
    let inRun = false

    for (let i = 0; i < this.childrenUIs.length; i++) {
      const child = this.childrenUIs[i]

      if (child.isInline) {
        if (!inRun) {
          const run = runs[runIndex++]

          inRun = true
          this.writeBufferEntry(bufferIndex++, {
            id: run.id,
            width: run.width,
            height: run.height,
            margin: ZERO_SPACING,
            hasExplicitWidth: isRow,
            hasExplicitHeight: true,
          })
        }

        continue
      }

      inRun = false

      if (!child.isBoxComponent) {
        continue
      }

      const width = useMeasured ? child.getMeasuredWidth() : child.getWidth()
      const height = useMeasured
        ? child.getMeasuredHeight()
        : child.getHeight()

      this.writeBufferEntry(bufferIndex++, {
        id: child.id,
        width,
        height,
        margin: child.getResolvedMargin(),
        hasExplicitWidth: child.styles.getLocal('width') !== undefined,
        hasExplicitHeight: child.styles.getLocal('height') !== undefined,
        minWidth: child.styles.getLocal('minWidth'),
        maxWidth: child.styles.getLocal('maxWidth'),
        minHeight: child.styles.getLocal('minHeight'),
        maxHeight: child.styles.getLocal('maxHeight'),
        flexGrow: child.getFlexGrow(),
        flexShrink: child.getFlexShrink(),
        alignSelf: child.getAlignSelf(),
        gridColumn: child.getGridColumn(),
        gridRow: child.getGridRow(),
        justifySelf: child.getJustifySelf(),
      })
    }

    buffer.length = bufferIndex

    return buffer
  }

  private buildMeasuredMixedRuns(
    availableInlineWidth: number,
  ): AnonymousInlineRun[] {
    const runs: AnonymousInlineRun[] = []

    let currentRun: AnonymousInlineRun | null = null
    let nextSyntheticId = -1

    for (let i = 0; i < this.childrenUIs.length; i++) {
      const child = this.childrenUIs[i]

      if (child.isInline) {
        if (!currentRun) {
          currentRun = {
            id: nextSyntheticId--,
            children: [],
            width: 0,
            height: 0,
          }
          runs.push(currentRun)
        }

        currentRun.children.push(child as InlineMeasurableChild)
      } else {
        currentRun = null
      }
    }

    for (let i = 0; i < runs.length; i++) {
      const run = runs[i]

      this.ensureInlineBlocksParsed(run.children)

      const lines = computeInlineLines({
        innerWidth: availableInlineWidth,
        interLine: this.getInterLine(),
        whiteSpace: this.getWhiteSpace(),
        children: this.toInlineChildSources(run.children),
      })

      run.width = lines.width
      run.height = Math.abs(lines.height)
    }

    this.anonymousRuns = runs
    this.anonymousRunsMeasuredWidth = availableInlineWidth

    return runs
  }

  private computeMixedLayout(forceRebuildRuns: boolean): void {
    const pad = this.getResolvedPadding()
    const direction = this.getContentDirection()
    const isRow =
      direction === ContentDirection.ROW
      || direction === ContentDirection.ROW_REVERSE
    const innerWidth = Math.max(0, this.layoutWidth - pad.left - pad.right)
    const widthChangedFromMeasure = this.layoutWidth !== this.measuredWidth
    const needsRebuild =
      forceRebuildRuns
      || this.anonymousRuns.length === 0
      || (widthChangedFromMeasure
        && this.anonymousRunsMeasuredWidth !== innerWidth)

    if (needsRebuild) {
      if (
        widthChangedFromMeasure
        && this.styles.getLocal('height') === undefined
        && this.layoutHeight === this.measuredHeight
      ) {
        const resynced = this.measureMixedContentSize(true, innerWidth)
        const nextHeight = clampDimension({
          value: resynced.height + pad.top + pad.bottom,
          min: this.styles.getLocal('minHeight'),
          max: this.styles.getLocal('maxHeight'),
        })

        if (nextHeight !== this.layoutHeight && nextHeight > 0) {
          this.layoutHeight = nextHeight
          this.size.set(this.layoutWidth, this.layoutHeight)
          this.frame.scale.set(this.layoutWidth, this.layoutHeight, 1)
          this.materials.updateBackgroundUniforms(this.size)
        }
      } else {
        this.buildMeasuredMixedRuns(innerWidth)
      }
    }

    const runs = this.anonymousRuns
    const buffer = this.fillMixedLayoutInputsBuffer({
      runs,
      useMeasured: true,
      isRow: this.isGridLayout() ? false : isRow,
    })

    if (this.isGridLayout()) {
      const gap = this.getGap()

      computeGridChildrenLayout({
        containerWidth: this.layoutWidth,
        containerHeight: this.layoutHeight,
        padding: pad,
        columnGap: this.getColumnGap() ?? gap,
        rowGap: this.getRowGap() ?? gap,
        gridTemplateColumns: this.getGridTemplateColumns(),
        gridTemplateRows: this.getGridTemplateRows(),
        gridAutoColumns: this.getGridAutoColumns(),
        gridAutoRows: this.getGridAutoRows(),
        gridAutoFlow: this.getGridAutoFlow(),
        justifyContent: this.getJustifyContent(),
        alignContent: this.getAlignContent(),
        justifyItems: this.getJustifyItems(),
        alignItems: this.styles.getLocal('alignItems') ?? AlignItems.STRETCH,
        children: buffer,
        out: this.childrenPos,
      })
    } else {
      computeBlockChildrenLayout({
        containerWidth: this.layoutWidth,
        containerHeight: this.layoutHeight,
        padding: pad,
        gap: this.getGap(),
        contentDirection: direction,
        justifyContent: this.getJustifyContent(),
        alignItems: this.getAlignItems(),
        flexWrap: this.getFlexWrap(),
        children: buffer,
        out: this.childrenPos,
      })
    }

    for (let i = 0; i < this.childrenBoxes.length; i++) {
      const child = this.childrenBoxes[i]
      const slot = this.childrenPos.get(child.id)

      if (slot) {
        child.applyStretchedLayoutSize(slot.width, slot.height)
      }
    }

    const combinedLines = [] as unknown as InlineLinesResult

    combinedLines.width = 0
    combinedLines.height = 0
    combinedLines.interLine = this.getInterLine()

    for (let i = 0; i < runs.length; i++) {
      const run = runs[i]
      const slot = this.childrenPos.get(run.id)

      if (!slot) {
        continue
      }

      const runLines = computeInlinesLayout({
        innerWidth: slot.width ?? run.width,
        innerHeight: slot.height ?? run.height,
        interLine: this.getInterLine(),
        justifyContent: JustifyContent.CENTER,
        textAlign: this.getTextAlign(),
        whiteSpace: this.getWhiteSpace(),
        children: this.toInlineChildSources(run.children),
      })

      for (const line of runLines) {
        line.x += slot.x
        line.y += slot.y

        for (const inline of line) {
          inline.offsetX += slot.x
          inline.offsetY += slot.y
        }

        combinedLines.push(line)
      }

      if (runLines.width > combinedLines.width) {
        combinedLines.width = runLines.width
      }

      combinedLines.height += runLines.height
    }

    this.lines = combinedLines
  }

  private writeBufferEntry(
    index: number,
    entry: MutableLayoutBoxInput,
  ): void {
    const existing = this.layoutBoxInputsBuffer[index]

    if (existing) {
      existing.id = entry.id
      existing.width = entry.width
      existing.height = entry.height
      existing.margin = entry.margin
      existing.hasExplicitWidth = entry.hasExplicitWidth
      existing.hasExplicitHeight = entry.hasExplicitHeight
      existing.minWidth = entry.minWidth
      existing.maxWidth = entry.maxWidth
      existing.minHeight = entry.minHeight
      existing.maxHeight = entry.maxHeight
      existing.flexGrow = entry.flexGrow
      existing.flexShrink = entry.flexShrink
      existing.alignSelf = entry.alignSelf
      existing.gridColumn = entry.gridColumn
      existing.gridRow = entry.gridRow
      existing.justifySelf = entry.justifySelf
    } else {
      this.layoutBoxInputsBuffer[index] = entry
    }
  }

  private ensureInlineBlocksParsed(
    inlineChildren: readonly InlineMeasurableChild[],
  ): void {
    for (const child of inlineChildren) {
      if (
        child.isInlineBlock
        && (
          child.inlines === null
          || this.context.scheduler.hasPendingFlag(child.id, DirtyFlag.Parse)
        )
      ) {
        child.parseParams()
        this.context.scheduler.clearPendingFlags(child.id, DirtyFlag.Parse)
      }
    }
  }

  private toInlineChildSources(
    inlineChildren: readonly InlineMeasurableChild[] =
      this.childrenInlines as InlineMeasurableChild[],
  ): InlineChildSource[] {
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

  private applyBestFit(params: {
    readonly mode: typeof BestFit[keyof typeof BestFit]
    readonly inlineChildren: InlineMeasurableChild[]
    readonly innerWidth: number
    readonly innerHeight: number
  }): boolean {
    const { mode, inlineChildren, innerWidth, innerHeight } = params
    const firstText = inlineChildren.find((child) => child.isText)
    const hasMeasurableText = inlineChildren.some(
      (child) =>
        child.isText
        && Boolean(child.content)
        && child.getFontAsset() !== null,
    )

    if (!firstText || !hasMeasurableText) {
      for (const child of inlineChildren) {
        if (!child.isInlineBlock) {
          child.fitFontSize = undefined
        }
      }

      return false
    }

    const baseFontSize = firstText.getFontSize()
    const initialMultiplier =
      firstText.fitFontSize && baseFontSize > 0
        ? firstText.fitFontSize / baseFontSize
        : 1

    computeBestFit({
      mode,
      innerWidth,
      innerHeight,
      initialMultiplier,
      measureSize: (multiplier) => {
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

        return {
          width: lines.width,
          height: Math.abs(lines.height),
        }
      },
      resetToBaseSize: () => {
        for (const child of inlineChildren) {
          if (child.isInlineBlock) {
            continue
          }

          child.fitFontSize = undefined
          child.calculateInlines?.(child.getFontSize())
        }
      },
    })

    return true
  }
}
