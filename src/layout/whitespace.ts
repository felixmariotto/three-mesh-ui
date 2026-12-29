import {
  LineBreakKind,
  WHITE_CHARS,
  Whitespace,
  type LineBreakKindValue,
  type WhitespaceValue,
} from './constants'
import type { InlineChildSource, InlineGlyph } from './types'

const LINE_BREAK_EPSILON = 1e-6

export interface ShouldBreakParams {
  readonly children: readonly InlineChildSource[]
  readonly childIndex: number
  readonly glyphIndex: number
  readonly lastInlineOffset: number
  readonly innerWidth: number
  readonly prevInline: InlineGlyph | undefined
  readonly prevBreakOn: string
  readonly prevIsInlineBlock: boolean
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
  readonly children: readonly InlineChildSource[]
  readonly startChildIndex: number
  readonly startGlyphIndex: number
  readonly innerWidth: number
}): number {
  const { children, startChildIndex, startGlyphIndex, innerWidth } = params

  let distance = 0
  let visualEnd = 0

  for (let c = startChildIndex; c < children.length; c++) {
    const child = children[c]

    if (!child.inlines) {
      continue
    }

    if (c > startChildIndex && child.isInlineBlock) {
      return visualEnd
    }

    const letterSpacing = child.isText
      ? child.letterSpacing * child.fontSize
      : 0
    const firstIndex = c === startChildIndex ? startGlyphIndex : 0

    for (let i = firstIndex; i < child.inlines.length; i++) {
      const inline = child.inlines[i]

      if (inline.lineBreak) {
        return visualEnd
      }

      const xoffset = inline.xoffset ?? 0
      const xadvance = inline.xadvance ?? inline.width
      const kerning = inline.kerning ?? 0

      visualEnd = distance + xoffset + kerning + inline.width
      distance += xadvance + kerning + letterSpacing

      if (visualEnd > innerWidth + LINE_BREAK_EPSILON) {
        return visualEnd
      }
    }
  }

  return visualEnd
}

export function shouldBreak(params: ShouldBreakParams): boolean {
  const {
    children,
    childIndex,
    glyphIndex,
    lastInlineOffset,
    innerWidth,
    prevInline,
    prevBreakOn,
    prevIsInlineBlock,
  } = params
  const child = children[childIndex]
  const inlines = child.inlines

  if (!inlines) {
    return false
  }

  const inline = inlines[glyphIndex]

  if (child.whiteSpace === Whitespace.PRE) {
    return inline.lineBreak === LineBreakKind.MANDATORY
  }

  if (child.whiteSpace === Whitespace.NOWRAP) {
    return false
  }

  if (inline.lineBreak === LineBreakKind.MANDATORY) {
    return true
  }

  const kerning = inline.kerning ?? 0
  const xoffset = inline.xoffset ?? 0

  if (
    lastInlineOffset > 0
    && lastInlineOffset + xoffset + kerning + inline.width
      > innerWidth + LINE_BREAK_EPSILON
  ) {
    return true
  }

  if (child.isInlineBlock || lastInlineOffset <= 0) {
    return false
  }

  const canBreakBefore =
    prevIsInlineBlock
    || Boolean(prevInline?.glyph && prevBreakOn.includes(prevInline.glyph))

  if (!canBreakBefore) {
    return false
  }

  const nextBreak = distanceToNextBreak({
    children,
    startChildIndex: childIndex,
    startGlyphIndex: glyphIndex,
    innerWidth,
  })

  return lastInlineOffset + nextBreak > innerWidth + LINE_BREAK_EPSILON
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
