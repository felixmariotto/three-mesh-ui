import { BestFit } from '../core/constants'
import type { BestFitValue } from '../core/types'
import {
  BEST_FIT_EPSILON,
  BEST_FIT_HEIGHT_TOLERANCE,
  BEST_FIT_INITIAL_MULTIPLIER,
  BEST_FIT_MAX_INITIAL_MULTIPLIER,
  BEST_FIT_MAX_ITERATIONS,
  BEST_FIT_MIN_SHRINK_MULTIPLIER,
  JustifyContent,
  type JustifyContentValue,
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

  for (const child of children) {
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
      const mustBreak = shouldBreak({
        inlines: child.inlines,
        index: i,
        lastInlineOffset,
        whiteSpace: child.whiteSpace,
        letterSpacing,
        breakOn: child.breakOn,
        innerWidth,
      })

      if (mustBreak) {
        const nextLine = createEmptyLine()

        nextLine.push(inline)
        lines.push(nextLine)
        inline.offsetX = xoffset
        lastInlineOffset = inline.width === 0 ? 0 : xadvance + letterSpacing
      } else {
        lines[lines.length - 1].push(inline)
        inline.offsetX = lastInlineOffset + xoffset + kerning
        lastInlineOffset = lastInlineOffset + xadvance + kerning + letterSpacing
      }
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

export interface BestFitParams {
  readonly mode: BestFitValue
  readonly innerHeight: number
  readonly initialMultiplier: number
  readonly measureHeight: (multiplier: number) => number
  readonly resetToBaseSize: () => void
}

export function computeBestFit(params: BestFitParams): void {
  const {
    mode,
    innerHeight,
    initialMultiplier,
    measureHeight,
    resetToBaseSize,
  } = params

  if (mode === BestFit.NONE) {
    return
  }

  const canGrow = mode === BestFit.GROW || mode === BestFit.AUTO
  const canShrink = mode === BestFit.SHRINK || mode === BestFit.AUTO
  let minMultiplier = canShrink
    ? BEST_FIT_MIN_SHRINK_MULTIPLIER
    : BEST_FIT_INITIAL_MULTIPLIER
  let maxMultiplier = canGrow
    ? BEST_FIT_MAX_INITIAL_MULTIPLIER
    : BEST_FIT_INITIAL_MULTIPLIER
  let multiplier = initialMultiplier
  let iterations = 1

  do {
    const textHeight = measureHeight(multiplier)

    if (textHeight > innerHeight) {
      if (!canShrink && multiplier <= minMultiplier) {
        resetToBaseSize()
        break
      }

      maxMultiplier = multiplier
      multiplier -= (maxMultiplier - minMultiplier) / 2
    } else {
      if (!canGrow && multiplier >= maxMultiplier) {
        resetToBaseSize()
        break
      }

      if (Math.abs(innerHeight - textHeight) < BEST_FIT_HEIGHT_TOLERANCE) {
        break
      }

      if (canGrow && Math.abs(multiplier - maxMultiplier) < BEST_FIT_EPSILON) {
        maxMultiplier *= 2
      }

      minMultiplier = multiplier
      multiplier += (maxMultiplier - minMultiplier) / 2
    }
  } while (++iterations <= BEST_FIT_MAX_ITERATIONS)
}
