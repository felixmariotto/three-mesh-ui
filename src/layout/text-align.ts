import { TextAlign, type TextAlignValue } from './constants'
import type { InlineLine } from './types'

interface LineOffsetParams {
  readonly lineWidth: number
  readonly innerWidth: number
  readonly isLastLine: boolean
}

type LineOffsetStrategy = (params: LineOffsetParams) => number

const LINE_OFFSET_STRATEGIES: Record<TextAlignValue, LineOffsetStrategy> = {
  [TextAlign.LEFT]: ({ innerWidth }) => -innerWidth / 2,
  [TextAlign.JUSTIFY]: ({ innerWidth }) => -innerWidth / 2,
  [TextAlign.JUSTIFY_LEFT]: ({ innerWidth }) => -innerWidth / 2,
  [TextAlign.RIGHT]: ({ lineWidth, innerWidth }) =>
    -lineWidth + innerWidth / 2,
  [TextAlign.JUSTIFY_RIGHT]: ({ lineWidth, innerWidth }) =>
    -lineWidth + innerWidth / 2,
  [TextAlign.CENTER]: ({ lineWidth }) => -lineWidth / 2,
  [TextAlign.JUSTIFY_CENTER]: ({ lineWidth, innerWidth, isLastLine }) =>
    isLastLine ? -lineWidth / 2 : -innerWidth / 2,
}

export interface ApplyTextAlignParams {
  readonly lines: readonly InlineLine[]
  readonly alignment: TextAlignValue
  readonly innerWidth: number
}

export function applyTextAlign(params: ApplyTextAlignParams): void {
  const { lines, alignment, innerWidth } = params
  const strategy =
    LINE_OFFSET_STRATEGIES[alignment]
    ?? LINE_OFFSET_STRATEGIES[TextAlign.CENTER]

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const offsetX = strategy({
      lineWidth: line.width,
      innerWidth,
      isLastLine: i === lines.length - 1,
    })

    for (const inline of line) {
      inline.offsetX += offsetX
    }

    line.x = offsetX
  }

  if (!alignment.startsWith(TextAlign.JUSTIFY)) {
    return
  }

  const skipLastLine = alignment.includes('-')
  const isRightJustify = alignment === TextAlign.JUSTIFY_RIGHT

  for (let i = 0; i < lines.length; i++) {
    if (skipLastLine && i === lines.length - 1) {
      return
    }

    const line = lines[i]
    const remainingSpace = innerWidth - line.width

    if (remainingSpace <= 0) {
      return
    }

    let validSpaces = 0

    for (let j = 1; j < line.length - 1; j++) {
      if (line[j].glyph === ' ') {
        validSpaces++
      }
    }

    if (validSpaces === 0) {
      continue
    }

    const additionalSpace = remainingSpace / validSpaces
    const inverter = isRightJustify ? -1 : 1

    if (isRightJustify) {
      line.reverse()
    }

    let incrementalOffsetX = 0

    for (let j = 1; j < line.length; j++) {
      const char = line[j]

      char.offsetX += incrementalOffsetX * inverter

      if (char.glyph === ' ') {
        incrementalOffsetX += additionalSpace
      }
    }

    if (isRightJustify) {
      line.reverse()
    }
  }
}
