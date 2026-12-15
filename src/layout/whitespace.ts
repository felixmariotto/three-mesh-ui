import {
  LineBreakKind,
  WHITE_CHARS,
  Whitespace,
  type LineBreakKindValue,
  type WhitespaceValue,
} from './constants'
import type { InlineGlyph } from './types'

export interface ShouldBreakParams {
  readonly inlines: readonly InlineGlyph[]
  readonly index: number
  readonly lastInlineOffset: number
  readonly whiteSpace: WhitespaceValue
  readonly letterSpacing: number
  readonly breakOn: string
  readonly innerWidth: number
}

export function collapseWhitespaceOnString(
  rawText: string,
  whiteSpace: WhitespaceValue,
): string {
  if (whiteSpace === Whitespace.NOWRAP || whiteSpace === Whitespace.NORMAL) {
    return rawText.replace(/[ \t\n]+/g, ' ')
  }

  if (whiteSpace === Whitespace.PRE_LINE) {
    return rawText
      .replace(/([ \t])+/g, ' ')
      .replace(/([ ])+\n/g, '\n')
      .replace(/\n([ ])+/g, '\n')
  }

  return rawText
}

export function newlineBreakability(
  whiteSpace: WhitespaceValue,
): LineBreakKindValue {
  if (
    whiteSpace === Whitespace.PRE
    || whiteSpace === Whitespace.PRE_LINE
    || whiteSpace === Whitespace.PRE_WRAP
  ) {
    return LineBreakKind.MANDATORY
  }

  return null
}

function distanceToNextBreak(params: {
  readonly inlines: readonly InlineGlyph[]
  readonly currentIndex: number
  readonly letterSpacing: number
  readonly innerWidth: number
}): number {
  const { inlines, currentIndex, letterSpacing, innerWidth } = params

  let distance = 0

  for (let i = currentIndex; i < inlines.length; i++) {
    const inline = inlines[i]
    const xadvance = inline.xadvance ?? inline.width
    const kerning = inline.kerning ?? 0

    if (inline.lineBreak) {
      return distance
    }

    distance += xadvance + kerning + letterSpacing

    if (distance > innerWidth) {
      return distance
    }
  }

  return distance
}

function shouldFriendlyBreak(params: {
  readonly prevInline: InlineGlyph | undefined
  readonly lastInlineOffset: number
  readonly nextBreak: number
  readonly breakOn: string
  readonly innerWidth: number
}): boolean {
  const { prevInline, lastInlineOffset, nextBreak, breakOn, innerWidth } =
    params

  if (!prevInline || !prevInline.glyph) {
    return false
  }

  const isBreakChar = breakOn.includes(prevInline.glyph)

  return isBreakChar && lastInlineOffset + nextBreak > innerWidth
}

export function shouldBreak(params: ShouldBreakParams): boolean {
  const {
    inlines,
    index,
    lastInlineOffset,
    whiteSpace,
    letterSpacing,
    breakOn,
    innerWidth,
  } = params
  const inline = inlines[index]

  if (whiteSpace === Whitespace.PRE) {
    return inline.lineBreak === LineBreakKind.MANDATORY
  }

  if (whiteSpace === Whitespace.NOWRAP) {
    return false
  }

  if (inline.lineBreak === LineBreakKind.MANDATORY) {
    return true
  }

  const kerning = inline.kerning ?? 0
  const xoffset = inline.xoffset ?? 0
  const xadvance = inline.xadvance ?? inline.width

  if (lastInlineOffset + xadvance + xoffset + kerning > innerWidth) {
    return true
  }

  const nextBreak = distanceToNextBreak({
    inlines,
    currentIndex: index,
    letterSpacing,
    innerWidth,
  })

  return shouldFriendlyBreak({
    prevInline: inlines[index - 1],
    lastInlineOffset,
    nextBreak,
    breakOn,
    innerWidth,
  })
}

function collapseLeftInlines(
  inlines: readonly InlineGlyph[],
  targetInline: InlineGlyph | undefined,
): void {
  if (!targetInline) {
    return
  }

  for (const inline of inlines) {
    inline.width = 0
    inline.height = 0
    inline.offsetX = targetInline.offsetX
  }
}

function collapseRightInlines(
  inlines: readonly InlineGlyph[],
  targetInline: InlineGlyph | undefined,
): void {
  if (!targetInline) {
    return
  }

  for (const inline of inlines) {
    inline.width = 0
    inline.height = 0
    inline.offsetX = targetInline.offsetX + targetInline.width
  }
}

export function collapseWhitespaceOnInlines(
  line: readonly InlineGlyph[],
  whiteSpace: WhitespaceValue,
): number {
  const firstInline = line[0]
  const lastInline = line[line.length - 1]

  if (whiteSpace === Whitespace.PRE) {
    return firstInline.offsetX
  }

  if (whiteSpace === Whitespace.PRE_WRAP) {
    if (firstInline.glyph === '\n' && line.length > 1) {
      collapseLeftInlines([firstInline], line[1])
    }

    if (lastInline.glyph === '\n' && line.length > 1) {
      collapseRightInlines([lastInline], line[line.length - 2])
    }

    return firstInline.offsetX
  }

  const leftToCollapse: InlineGlyph[] = []
  let leftTarget: InlineGlyph | undefined

  for (let i = 0; i < line.length; i++) {
    const inline = line[i]

    if (inline.glyph && inline.glyph in WHITE_CHARS && line.length > i) {
      leftToCollapse.push(inline)
      leftTarget = line[i + 1]
      continue
    }

    break
  }

  collapseLeftInlines(leftToCollapse, leftTarget)

  const rightToCollapse: InlineGlyph[] = []
  let rightTarget: InlineGlyph | undefined

  for (let i = line.length - 1; i > 0; i--) {
    const inline = line[i]

    if (inline.glyph && inline.glyph in WHITE_CHARS) {
      rightToCollapse.push(inline)
      rightTarget = line[i - 1]
      continue
    }

    break
  }

  collapseRightInlines(rightToCollapse, rightTarget)

  return firstInline.offsetX
}
