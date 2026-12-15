import type { ResolvedSpacing } from '../core/types'
import {
  AlignItems,
  ContentDirection,
  JustifyContent,
  type AlignItemsValue,
  type ContentDirectionValue,
  type JustifyContentValue,
} from './constants'
import { resolveSpacing } from './spacing'
import type {
  BlockLayoutParams,
  BoxPosition,
  LayoutBoxInput,
} from './types'

interface DirectionConfig {
  readonly isRow: boolean
  readonly reverse: 1 | -1
  readonly primaryAxis: 'x' | 'y'
  readonly secondaryAxis: 'x' | 'y'
}

const DIRECTION_CONFIGS: Record<ContentDirectionValue, DirectionConfig> = {
  [ContentDirection.ROW]: {
    isRow: true,
    reverse: 1,
    primaryAxis: 'x',
    secondaryAxis: 'y',
  },
  [ContentDirection.ROW_REVERSE]: {
    isRow: true,
    reverse: -1,
    primaryAxis: 'x',
    secondaryAxis: 'y',
  },
  [ContentDirection.COLUMN]: {
    isRow: false,
    reverse: -1,
    primaryAxis: 'y',
    secondaryAxis: 'x',
  },
  [ContentDirection.COLUMN_REVERSE]: {
    isRow: false,
    reverse: 1,
    primaryAxis: 'y',
    secondaryAxis: 'x',
  },
}

type JustifyShiftStrategy = (remainingSpace: number) => number

const JUSTIFY_SHIFT_STRATEGIES: Record<
  JustifyContentValue,
  JustifyShiftStrategy
> = {
  [JustifyContent.START]: () => 0,
  [JustifyContent.CENTER]: (remainingSpace) => remainingSpace / 2,
  [JustifyContent.END]: (remainingSpace) => remainingSpace,
  [JustifyContent.SPACE_AROUND]: () => 0,
  [JustifyContent.SPACE_BETWEEN]: () => 0,
  [JustifyContent.SPACE_EVENLY]: () => 0,
}

interface MarginDistributionParams {
  readonly count: number
  readonly remainingSpace: number
  readonly reverse: 1 | -1
}

type JustifyMarginStrategy = (params: MarginDistributionParams) => number[]

function createZeroMargins(count: number): number[] {
  return new Array<number>(count).fill(0)
}

const JUSTIFY_MARGIN_STRATEGIES: Record<
  JustifyContentValue,
  JustifyMarginStrategy
> = {
  [JustifyContent.START]: ({ count }) => createZeroMargins(count),
  [JustifyContent.CENTER]: ({ count }) => createZeroMargins(count),
  [JustifyContent.END]: ({ count }) => createZeroMargins(count),
  [JustifyContent.SPACE_BETWEEN]: ({ count, remainingSpace, reverse }) => {
    const margins = createZeroMargins(count)

    if (remainingSpace > 0 && count > 1) {
      const step = (remainingSpace / (count - 1)) * reverse

      for (let i = 1; i < count; i++) {
        margins[i] = step * i
      }
    }

    return margins
  },
  [JustifyContent.SPACE_EVENLY]: ({ count, remainingSpace, reverse }) => {
    const margins = createZeroMargins(count)

    if (remainingSpace > 0 && count > 1) {
      const step = (remainingSpace / (count + 1)) * reverse

      for (let i = 0; i < count; i++) {
        margins[i] = step * (i + 1)
      }
    }

    return margins
  },
  [JustifyContent.SPACE_AROUND]: ({ count, remainingSpace, reverse }) => {
    const margins = createZeroMargins(count)

    if (remainingSpace > 0 && count > 1) {
      const step = (remainingSpace / count) * reverse
      const start = step / 2

      margins[0] = start

      for (let i = 1; i < count; i++) {
        margins[i] = start + step * i
      }
    }

    return margins
  },
}

interface AlignOffsetParams {
  readonly containerWidth: number
  readonly containerHeight: number
  readonly pad: ResolvedSpacing
  readonly childCrossSize: number
  readonly childMargin: ResolvedSpacing
  readonly isRow: boolean
}

type AlignStrategy = (params: AlignOffsetParams) => number

const ALIGN_STRATEGIES: Record<AlignItemsValue, AlignStrategy> = {
  [AlignItems.CENTER]: ({
    pad,
    childMargin,
    isRow,
  }) => {
    if (isRow) {
      return (pad.bottom - pad.top + childMargin.bottom - childMargin.top) / 2
    }

    return (pad.left - pad.right + childMargin.left - childMargin.right) / 2
  },
  [AlignItems.STRETCH]: ({
    pad,
    childMargin,
    isRow,
  }) => {
    if (isRow) {
      return (pad.bottom - pad.top + childMargin.bottom - childMargin.top) / 2
    }

    return (pad.left - pad.right + childMargin.left - childMargin.right) / 2
  },
  [AlignItems.START]: ({
    containerWidth,
    containerHeight,
    pad,
    childCrossSize,
    childMargin,
    isRow,
  }) => {
    if (isRow) {
      const topEdge = containerHeight / 2 - pad.top

      return topEdge - childCrossSize / 2 - childMargin.top
    }

    const leftEdge = -containerWidth / 2 + pad.left

    return leftEdge + childCrossSize / 2 + childMargin.left
  },
  [AlignItems.END]: ({
    containerWidth,
    containerHeight,
    pad,
    childCrossSize,
    childMargin,
    isRow,
  }) => {
    if (isRow) {
      const bottomEdge = -containerHeight / 2 + pad.bottom

      return bottomEdge + childCrossSize / 2 + childMargin.bottom
    }

    const rightEdge = containerWidth / 2 - pad.right

    return rightEdge - childCrossSize / 2 - childMargin.right
  },
}

function getPrimaryStartPos(params: {
  readonly containerWidth: number
  readonly containerHeight: number
  readonly pad: ResolvedSpacing
  readonly config: DirectionConfig
}): number {
  const { containerWidth, containerHeight, pad, config } = params

  if (config.isRow) {
    return config.reverse === 1
      ? -containerWidth / 2 + pad.left
      : containerWidth / 2 - pad.right
  }

  return config.reverse === -1
    ? containerHeight / 2 - pad.top
    : -containerHeight / 2 + pad.bottom
}

function getPrimaryMargins(params: {
  readonly margin: ResolvedSpacing
  readonly config: DirectionConfig
}): { readonly start: number; readonly end: number } {
  const { margin, config } = params

  if (config.isRow) {
    return config.reverse === 1
      ? { start: margin.left, end: margin.right }
      : { start: margin.right, end: margin.left }
  }

  return config.reverse === -1
    ? { start: margin.top, end: margin.bottom }
    : { start: margin.bottom, end: margin.top }
}

export function computeGapTotal(count: number, gap: number): number {
  return count > 1 ? gap * (count - 1) : 0
}

export function sumChildrenSide(
  children: readonly LayoutBoxInput[],
  side: 'width' | 'height',
): number {
  let total = 0

  for (const child of children) {
    const margin = resolveSpacing(child.margin)

    if (side === 'width') {
      total += child.width + margin.left + margin.right
    } else {
      total += child.height + margin.top + margin.bottom
    }
  }

  return total
}

export function getHighestChildSide(
  children: readonly LayoutBoxInput[],
  side: 'width' | 'height',
): number {
  let max = 0

  for (const child of children) {
    const margin = resolveSpacing(child.margin)
    const candidate =
      side === 'width'
        ? child.width + margin.left + margin.right
        : child.height + margin.top + margin.bottom

    if (candidate > max) {
      max = candidate
    }
  }

  return max
}

export function computeBlockChildrenLayout(
  params: BlockLayoutParams,
): Map<number, BoxPosition> {
  const {
    containerWidth,
    containerHeight,
    padding,
    gap = 0,
    contentDirection,
    justifyContent,
    alignItems,
    children,
  } = params
  const positions = new Map<number, BoxPosition>()

  if (children.length === 0) {
    return positions
  }

  const config =
    DIRECTION_CONFIGS[contentDirection]
    ?? DIRECTION_CONFIGS[ContentDirection.COLUMN]
  const pad = resolveSpacing(padding)
  const innerWidth = containerWidth - pad.left - pad.right
  const innerHeight = containerHeight - pad.top - pad.bottom
  const innerPrimary = config.isRow ? innerWidth : innerHeight
  const resolvedMargins = children.map((child) => resolveSpacing(child.margin))

  let cursor = getPrimaryStartPos({
    containerWidth,
    containerHeight,
    pad,
    config,
  })

  for (let i = 0; i < children.length; i++) {
    const child = children[i]
    const childPrimary = config.isRow ? child.width : child.height
    const primaryMargin = getPrimaryMargins({
      margin: resolvedMargins[i],
      config,
    })

    if (i > 0 && gap !== 0) {
      cursor += gap * config.reverse
    }

    cursor += primaryMargin.start * config.reverse

    const pos: BoxPosition = { x: 0, y: 0 }

    pos[config.primaryAxis] = cursor + (childPrimary / 2) * config.reverse
    positions.set(child.id, pos)
    cursor += config.reverse * (childPrimary + primaryMargin.end)
  }

  const primarySide = config.isRow ? 'width' : 'height'
  const usedSpace =
    sumChildrenSide(children, primarySide)
    + computeGapTotal(children.length, gap)
  const remainingSpace = innerPrimary - usedSpace
  const shiftStrategy =
    JUSTIFY_SHIFT_STRATEGIES[justifyContent]
    ?? JUSTIFY_SHIFT_STRATEGIES[JustifyContent.START]
  const marginStrategy =
    JUSTIFY_MARGIN_STRATEGIES[justifyContent]
    ?? JUSTIFY_MARGIN_STRATEGIES[JustifyContent.START]
  const justificationShift = shiftStrategy(remainingSpace) * config.reverse
  const justificationMargins = marginStrategy({
    count: children.length,
    remainingSpace,
    reverse: config.reverse,
  })
  const alignStrategy =
    ALIGN_STRATEGIES[alignItems] ?? ALIGN_STRATEGIES[AlignItems.CENTER]

  for (let i = 0; i < children.length; i++) {
    const child = children[i]
    const pos = positions.get(child.id)!
    const childCrossSize = config.isRow ? child.height : child.width

    pos[config.primaryAxis] += justificationShift + justificationMargins[i]
    pos[config.secondaryAxis] = alignStrategy({
      containerWidth,
      containerHeight,
      pad,
      childCrossSize,
      childMargin: resolvedMargins[i],
      isRow: config.isRow,
    })
  }

  return positions
}
