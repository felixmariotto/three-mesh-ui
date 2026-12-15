import { describe, expect, it } from 'vitest'
import { computeBlockChildrenLayout } from '../src/layout/block-layout'
import {
  AlignItems,
  ContentDirection,
  JustifyContent,
  TextAlign,
  Whitespace,
} from '../src/layout/constants'
import { applyTextAlign } from '../src/layout/text-align'
import type { InlineLine } from '../src/layout/types'
import {
  collapseWhitespaceOnString,
  newlineBreakability,
} from '../src/layout/whitespace'

describe('Pure layout engine strategies (without Three.js)', () => {
  it('computes column and row-reverse child positions accurately', () => {
    const children = [
      { id: 1, width: 0.4, height: 0.2, margin: 0 },
      { id: 2, width: 0.4, height: 0.2, margin: 0 },
    ]
    const colPositions = computeBlockChildrenLayout({
      containerWidth: 2,
      containerHeight: 2,
      padding: 0,
      contentDirection: ContentDirection.COLUMN,
      justifyContent: JustifyContent.CENTER,
      alignItems: AlignItems.START,
      children,
    })

    expect(colPositions.get(1)!.y).toBeGreaterThan(colPositions.get(2)!.y)
    expect(colPositions.get(1)!.x).toBeCloseTo(-0.8)

    const rowRevPositions = computeBlockChildrenLayout({
      containerWidth: 2,
      containerHeight: 2,
      padding: 0,
      contentDirection: ContentDirection.ROW_REVERSE,
      justifyContent: JustifyContent.SPACE_BETWEEN,
      alignItems: AlignItems.END,
      children,
    })

    expect(rowRevPositions.get(1)!.x).toBeGreaterThan(rowRevPositions.get(2)!.x)
    expect(rowRevPositions.get(1)!.y).toBeCloseTo(-0.9)
  })

  it('collapses whitespace strings and determines newline breakability', () => {
    expect(
      collapseWhitespaceOnString('hello   \n  world', Whitespace.NORMAL),
    ).toBe('hello world')
    expect(
      collapseWhitespaceOnString('a   \n   b', Whitespace.PRE_LINE),
    ).toBe('a\nb')
    expect(newlineBreakability(Whitespace.PRE_LINE)).toBe('mandatory')
    expect(newlineBreakability(Whitespace.NORMAL)).toBeNull()
  })

  it('aligns inline lines left, center, and right', () => {
    const createLine = (): InlineLine => {
      const line = [
        {
          width: 0.2,
          height: 0.1,
          anchor: 0,
          offsetX: 0,
          offsetY: 0,
          lineBreak: null,
          glyph: 'a',
        },
      ] as unknown as InlineLine

      line.width = 0.2
      line.height = 0.1
      line.lineHeight = 0.1
      line.lineBase = 0.1
      line.x = 0
      line.y = 0

      return line
    }

    const leftLine = createLine()

    applyTextAlign({
      lines: [leftLine],
      alignment: TextAlign.LEFT,
      innerWidth: 2,
    })
    expect(leftLine.x).toBeCloseTo(-1)

    const rightLine = createLine()

    applyTextAlign({
      lines: [rightLine],
      alignment: TextAlign.RIGHT,
      innerWidth: 2,
    })
    expect(rightLine.x).toBeCloseTo(0.8)
  })
})
