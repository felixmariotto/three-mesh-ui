import { BestFit } from '../core/constants'
import type { BestFitValue } from '../core/types'
import {
  BEST_FIT_INITIAL_MULTIPLIER,
  BEST_FIT_MAX_INITIAL_MULTIPLIER,
  BEST_FIT_MAX_ITERATIONS,
  BEST_FIT_MIN_SHRINK_MULTIPLIER,
  BEST_FIT_MIN_TOLERANCE,
  BEST_FIT_RELATIVE_TOLERANCE,
  JustifyContent,
  VerticalAlign,
  type JustifyContentValue,
  type VerticalAlignValue,
  type WhitespaceValue,
} from './constants'
import { applyTextAlign } from './text-align'
import type {
  InlineChildSource,
  InlineGlyph,
  InlineLayoutParams,
  InlineLine,
  InlineLinesResult,
} from './types'
import { collapseWhitespaceOnInlines, shouldBreak } from './whitespace'

function createEmptyLine(): InlineLine {
  const line = [] as unknown as InlineLine

  line.lineHeight = 0
  line.lineBase = 0
  line.width = 0
  line.height = 0
  line.x = 0
  line.y = 0

  return line
}

function createLinesResult(interLine: number): InlineLinesResult {
  const lines = [createEmptyLine()] as unknown as InlineLinesResult

  lines.width = 0
  lines.height = 0
  lines.interLine = interLine

  return lines
}

interface VerticalAlignParams {
  readonly lineOffsetY: number
  readonly lineHeight: number
  readonly lineBase: number
  readonly itemHeight: number
}

type VerticalAlignStrategy = (params: VerticalAlignParams) => number

const VERTICAL_ALIGN_STRATEGIES: Record<
  VerticalAlignValue,
  VerticalAlignStrategy
> = {
  [VerticalAlign.TOP]: ({ lineOffsetY, itemHeight }) =>
    lineOffsetY - itemHeight,
  [VerticalAlign.MIDDLE]: ({ lineOffsetY, lineHeight, itemHeight }) =>
    lineOffsetY - (lineHeight + itemHeight) / 2,
  [VerticalAlign.BOTTOM]: ({ lineOffsetY, lineHeight }) =>
    lineOffsetY - lineHeight,
  [VerticalAlign.BASELINE]: ({ lineOffsetY, lineBase }) =>
    lineOffsetY - lineBase,
}

function computeLineWidth(line: readonly InlineGlyph[]): number {
  const firstInline = line[0]
  const lastInline = line[line.length - 1]

  return lastInline.offsetX + lastInline.width + firstInline.offsetX
}

export interface ComputeLinesParams {
  readonly innerWidth: number
  readonly interLine: number
  readonly whiteSpace: WhitespaceValue
  readonly children: readonly InlineChildSource[]
}

export function computeInlineLines(
  params: ComputeLinesParams,
): InlineLinesResult {
  const { innerWidth, interLine, whiteSpace, children } = params
  const lines = createLinesResult(interLine)

  let lastInlineOffset = 0
  let lineFirstOffsetX = 0
  let lineHasNonWhitespace = false
  let prevInline: InlineGlyph | undefined
  let prevBreakOn = ''
  let prevIsInlineBlock = false

  for (let childIndex = 0; childIndex < children.length; childIndex++) {
    const child = children[childIndex]

    if (!child.inlines) {
      continue
    }

    const letterSpacing = child.isText
      ? child.letterSpacing * child.fontSize
      : 0

    for (let i = 0; i < child.inlines.length; i++) {
      const inline = child.inlines[i]
      const kerning = inline.kerning ?? 0
      const xoffset = inline.xoffset ?? 0
      const xadvance = inline.xadvance ?? inline.width
      const effectiveOffset =
        lineHasNonWhitespace
          ? Math.max(0, lastInlineOffset - lineFirstOffsetX)
          : 0
      const mustBreak = shouldBreak({
        children,
        childIndex,
        glyphIndex: i,
        lastInlineOffset: effectiveOffset,
        innerWidth,
        prevInline,
        prevBreakOn,
        prevIsInlineBlock,
      })

      if (mustBreak) {
        const nextLine = createEmptyLine()

        nextLine.push(inline)
        lines.push(nextLine)
        inline.offsetX = xoffset
        lineHasNonWhitespace = inline.width > 0
        lineFirstOffsetX = lineHasNonWhitespace ? xoffset : 0
        lastInlineOffset = inline.width === 0 ? 0 : xadvance + letterSpacing
      } else {
        lines[lines.length - 1].push(inline)
        inline.offsetX = lastInlineOffset + xoffset + kerning

        if (!lineHasNonWhitespace && inline.width > 0) {
          lineHasNonWhitespace = true
          lineFirstOffsetX = inline.offsetX
        }

        lastInlineOffset = lastInlineOffset + xadvance + kerning + letterSpacing
      }

      prevInline = inline
      prevBreakOn = child.breakOn
      prevIsInlineBlock = child.isInlineBlock
    }
  }

  let maxWidth = 0
  let totalHeight = 0
  let lineOffsetY = -interLine / 2

  for (const line of lines) {
    let lineHeight = 0
    let lineBase = 0

    for (const inline of line) {
      const charHeight = inline.lineHeight ?? inline.height
      const charBase = inline.lineBase ?? inline.height

      if (charHeight > lineHeight) {
        lineHeight = charHeight
      }

      if (charBase > lineBase) {
        lineBase = charBase
      }
    }

    line.lineHeight = lineHeight
    line.lineBase = lineBase
    line.width = 0
    line.height = lineHeight

    if (line.length > 0) {
      const whiteSpaceOffset = collapseWhitespaceOnInlines(line, whiteSpace)

      for (const inline of line) {
        inline.offsetX -= whiteSpaceOffset
      }

      line.width = computeLineWidth(line)

      if (line.width > maxWidth) {
        maxWidth = line.width
      }

      for (const inline of line) {
        if (inline.verticalAlign !== undefined) {
          const alignStrategy =
            VERTICAL_ALIGN_STRATEGIES[inline.verticalAlign]
            ?? VERTICAL_ALIGN_STRATEGIES[VerticalAlign.TOP]

          inline.offsetY = alignStrategy({
            lineOffsetY,
            lineHeight: line.lineHeight,
            lineBase: line.lineBase,
            itemHeight: inline.height,
          })
          continue
        }

        inline.offsetY = lineOffsetY - inline.height - inline.anchor

        if (
          inline.lineHeight !== undefined
          && inline.lineBase !== undefined
          && inline.lineHeight < line.lineHeight
        ) {
          inline.offsetY -= line.lineBase - inline.lineBase
        }
      }

      line.y = lineOffsetY
      totalHeight += line.lineHeight + interLine
      lineOffsetY -= line.lineHeight + interLine
    }
  }

  lines.height = totalHeight
  lines.width = maxWidth

  return lines
}

type VerticalJustifyStrategy = (params: {
  readonly innerHeight: number
  readonly textHeight: number
}) => number

const VERTICAL_JUSTIFY_STRATEGIES: Record<
  JustifyContentValue,
  VerticalJustifyStrategy
> = {
  [JustifyContent.START]: ({ innerHeight }) => innerHeight / 2,
  [JustifyContent.END]: ({ innerHeight, textHeight }) =>
    textHeight - innerHeight / 2,
  [JustifyContent.CENTER]: ({ textHeight }) => textHeight / 2,
  [JustifyContent.SPACE_BETWEEN]: ({ innerHeight }) => innerHeight / 2,
  [JustifyContent.SPACE_AROUND]: ({ innerHeight }) => innerHeight / 2,
  [JustifyContent.SPACE_EVENLY]: ({ innerHeight }) => innerHeight / 2,
}

export function computeInlinesLayout(
  params: InlineLayoutParams,
): InlineLinesResult {
  const {
    innerWidth,
    innerHeight,
    interLine,
    justifyContent,
    textAlign,
    whiteSpace,
    children,
  } = params
  const lines = computeInlineLines({
    innerWidth,
    interLine,
    whiteSpace,
    children,
  })
  const textHeight = Math.abs(lines.height)
  const justifyStrategy =
    VERTICAL_JUSTIFY_STRATEGIES[justifyContent]
    ?? VERTICAL_JUSTIFY_STRATEGIES[JustifyContent.START]
  const justificationOffset = justifyStrategy({ innerHeight, textHeight })

  for (const line of lines) {
    line.y += justificationOffset

    for (const inline of line) {
      inline.offsetY += justificationOffset
    }
  }

  applyTextAlign({
    lines,
    alignment: textAlign,
    innerWidth,
  })

  return lines
}

export interface MeasuredInlineBox {
  readonly width: number
  readonly height: number
}

export interface BestFitParams {
  readonly mode: BestFitValue
  readonly innerWidth: number
  readonly innerHeight: number
  readonly initialMultiplier: number
  readonly measureSize: (multiplier: number) => MeasuredInlineBox
  readonly resetToBaseSize: () => void
}

export function computeBestFit(params: BestFitParams): void {
  const {
    mode,
    innerWidth,
    innerHeight,
    initialMultiplier,
    measureSize,
    resetToBaseSize,
  } = params

  if (mode === BestFit.NONE || innerWidth <= 0 || innerHeight <= 0) {
    return
  }

  const canGrow = mode === BestFit.GROW || mode === BestFit.AUTO
  const canShrink = mode === BestFit.SHRINK || mode === BestFit.AUTO
  const heightTol = Math.max(
    BEST_FIT_MIN_TOLERANCE,
    innerHeight * BEST_FIT_RELATIVE_TOLERANCE,
  )

  let minMultiplier = canShrink
    ? BEST_FIT_MIN_SHRINK_MULTIPLIER
    : BEST_FIT_INITIAL_MULTIPLIER
  let maxMultiplier = canGrow
    ? Math.max(BEST_FIT_MAX_INITIAL_MULTIPLIER, initialMultiplier)
    : BEST_FIT_INITIAL_MULTIPLIER
  let multiplier = canGrow
    ? Math.max(initialMultiplier, minMultiplier)
    : Math.min(Math.max(initialMultiplier, minMultiplier), maxMultiplier)
  let hasUpperBound = !canGrow
  let bestValidMultiplier: number | null = null
  let lastAppliedMultiplier = multiplier
  let wasReset = false
  let iterations = 1

  do {
    const measured = measureSize(multiplier)

    if (measured.width <= 0 && measured.height <= 0) {
      resetToBaseSize()
      wasReset = true
      break
    }

    const fits =
      measured.height <= innerHeight && measured.width <= innerWidth

    lastAppliedMultiplier = multiplier

    if (!fits) {
      if (!canShrink && multiplier <= minMultiplier) {
        resetToBaseSize()
        wasReset = true
        break
      }

      hasUpperBound = true
      maxMultiplier = multiplier
      multiplier = (minMultiplier + maxMultiplier) / 2
    } else {
      bestValidMultiplier = multiplier

      if (!canGrow && multiplier >= maxMultiplier) {
        resetToBaseSize()
        wasReset = true
        break
      }

      const closeToHeight = innerHeight - measured.height <= heightTol
      const multiplierTol = Math.max(
        BEST_FIT_MIN_TOLERANCE,
        multiplier * BEST_FIT_RELATIVE_TOLERANCE,
      )
      const intervalConverged =
        hasUpperBound && maxMultiplier - minMultiplier <= multiplierTol

      if (closeToHeight || intervalConverged) {
        break
      }

      minMultiplier = multiplier

      if (!hasUpperBound) {
        maxMultiplier = Math.max(maxMultiplier, multiplier * 2)
        multiplier = maxMultiplier
      } else {
        multiplier = (minMultiplier + maxMultiplier) / 2
      }
    }
  } while (++iterations <= BEST_FIT_MAX_ITERATIONS)

  if (!wasReset) {
    if (bestValidMultiplier !== null) {
      if (lastAppliedMultiplier !== bestValidMultiplier) {
        measureSize(bestValidMultiplier)
      }
    } else if (!canShrink) {
      resetToBaseSize()
    }
  }
}
