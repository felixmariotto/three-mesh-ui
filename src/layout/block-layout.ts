import {
  AlignItems,
  ContentDirection,
  JustifyContent,
  type AlignItemsValue,
  type ContentDirectionValue,
  type JustifyContentValue,
} from './constants'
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

type JustifyOffsetStrategy = (axisOffset: number) => number

const JUSTIFY_OFFSET_STRATEGIES: Record<
  JustifyContentValue,
  JustifyOffsetStrategy
> = {
  [JustifyContent.START]: () => 0,
  [JustifyContent.CENTER]: (axisOffset) => axisOffset / 2,
  [JustifyContent.END]: (axisOffset) => axisOffset,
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
  readonly axisTarget: number
  readonly childCrossSize: number
  readonly childMargin: number
  readonly isRow: boolean
}

type AlignStrategy = (params: AlignOffsetParams) => number

const ALIGN_STRATEGIES: Record<AlignItemsValue, AlignStrategy> = {
  [AlignItems.CENTER]: () => 0,
  [AlignItems.STRETCH]: () => 0,
  [AlignItems.START]: ({ axisTarget, childCrossSize, childMargin, isRow }) => {
    const delta = axisTarget - childCrossSize / 2 - childMargin

    return isRow ? delta : -delta
  },
  [AlignItems.END]: ({ axisTarget, childCrossSize, childMargin, isRow }) => {
    const delta = axisTarget - childCrossSize / 2 - childMargin

    return isRow ? -delta : delta
  },
}

export function sumChildrenSide(
  children: readonly LayoutBoxInput[],
  side: 'width' | 'height',
): number {
  let total = 0

  for (const child of children) {
    const size = side === 'width' ? child.width : child.height

    total += size + child.margin * 2
  }

  return total
}

export function getHighestChildSide(
  children: readonly LayoutBoxInput[],
  side: 'width' | 'height',
): number {
  let max = 0

  for (const child of children) {
    const size = side === 'width' ? child.width : child.height
    const candidate = size + child.margin * 2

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
  const innerWidth = containerWidth - padding * 2
  const innerHeight = containerHeight - padding * 2
  const innerPrimary = config.isRow ? innerWidth : innerHeight
  const startPos = (innerPrimary / 2) * -config.reverse

  let cursor = startPos

  for (const child of children) {
    const childPrimary = config.isRow ? child.width : child.height

    cursor += child.margin * config.reverse

    const pos: BoxPosition = { x: 0, y: 0 }

    pos[config.primaryAxis] = cursor + (childPrimary / 2) * config.reverse
    positions.set(child.id, pos)
    cursor += config.reverse * (childPrimary + child.margin)
  }

  const primarySide = config.isRow ? 'width' : 'height'
  const usedSpace = sumChildrenSide(children, primarySide)
  const remainingSpace = innerPrimary - usedSpace
  const axisOffset = startPos * 2 - usedSpace * Math.sign(startPos)
  const offsetStrategy =
    JUSTIFY_OFFSET_STRATEGIES[justifyContent]
    ?? JUSTIFY_OFFSET_STRATEGIES[JustifyContent.START]
  const marginStrategy =
    JUSTIFY_MARGIN_STRATEGIES[justifyContent]
    ?? JUSTIFY_MARGIN_STRATEGIES[JustifyContent.START]
  const justificationOffset = offsetStrategy(axisOffset)
  const justificationMargins = marginStrategy({
    count: children.length,
    remainingSpace,
    reverse: config.reverse,
  })
  const alignStrategy =
    ALIGN_STRATEGIES[alignItems] ?? ALIGN_STRATEGIES[AlignItems.CENTER]
  const axisTarget =
    (config.isRow ? containerHeight : containerWidth) / 2 - padding

  for (let i = 0; i < children.length; i++) {
    const child = children[i]
    const pos = positions.get(child.id)!
    const childCrossSize = config.isRow ? child.height : child.width

    pos[config.primaryAxis] -= justificationOffset - justificationMargins[i]
    pos[config.secondaryAxis] = alignStrategy({
      axisTarget,
      childCrossSize,
      childMargin: child.margin,
      isRow: config.isRow,
    })
  }

  return positions
}
