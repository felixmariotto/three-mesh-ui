import { describe, expect, it } from 'vitest'
import {
  AlignContent,
  AlignItems,
  AlignSelf,
  GridAutoFlow,
  JustifyContent,
  JustifyItems,
  JustifySelf,
} from '../src/layout/constants'
import {
  computeGridChildrenLayout,
  measureGridSize,
} from '../src/layout/grid-layout'
import type { BoxPosition, LayoutBoxInput } from '../src/layout/types'

function box(
  id: number,
  overrides: Partial<LayoutBoxInput> = {},
): LayoutBoxInput {
  return {
    id,
    width: 0.2,
    height: 0.1,
    margin: 0,
    hasExplicitWidth: false,
    hasExplicitHeight: false,
    ...overrides,
  }
}

describe('computeGridChildrenLayout', () => {
  it('lays out numeric shorthand columns (3 -> 3x1fr) with auto rows', () => {
    const children = [
      box(1),
      box(2),
      box(3),
      box(4),
    ]
    const pos = computeGridChildrenLayout({
      containerWidth: 3,
      containerHeight: 1,
      padding: 0,
      columnGap: 0,
      rowGap: 0,
      gridTemplateColumns: 3,
      gridAutoRows: 0.2,
      gridAutoFlow: GridAutoFlow.ROW,
      justifyContent: JustifyContent.START,
      alignContent: AlignContent.START,
      justifyItems: JustifyItems.STRETCH,
      alignItems: AlignItems.STRETCH,
      children,
    })

    expect(pos.get(1)?.x).toBeCloseTo(-1, 5)
    expect(pos.get(1)?.y).toBeCloseTo(0.4, 5)
    expect(pos.get(1)?.width).toBeCloseTo(1, 5)
    expect(pos.get(1)?.height).toBeCloseTo(0.2, 5)
    expect(pos.get(2)?.x).toBeCloseTo(0, 5)
    expect(pos.get(2)?.y).toBeCloseTo(0.4, 5)
    expect(pos.get(3)?.x).toBeCloseTo(1, 5)
    expect(pos.get(3)?.y).toBeCloseTo(0.4, 5)
    expect(pos.get(4)?.x).toBeCloseTo(-1, 5)
    expect(pos.get(4)?.y).toBeCloseTo(0.2, 5)
  })

  it('resolves mixed fixed, auto, fr, and minmax tracks', () => {
    const children = [
      box(1, { width: 0.2 }),
      box(2, { width: 0.3 }),
      box(3, { width: 0.1 }),
      box(4, { width: 0.1 }),
    ]
    const pos = computeGridChildrenLayout({
      containerWidth: 2,
      containerHeight: 0.5,
      padding: 0,
      columnGap: 0,
      rowGap: 0,
      gridTemplateColumns: [0.4, 'auto', '1fr', { min: 0.6, max: '1fr' }],
      gridTemplateRows: ['1fr'],
      justifyContent: JustifyContent.START,
      alignContent: AlignContent.START,
      justifyItems: JustifyItems.STRETCH,
      alignItems: AlignItems.STRETCH,
      children,
    })

    // col0 = 0.4, col1 = 0.3 (auto), remaining = 1.3
    // equal 1fr share = 0.65 >= min(0.6), so col2 = 0.65, col3 = 0.65
    expect(pos.get(1)?.width).toBeCloseTo(0.4, 5)
    expect(pos.get(2)?.width).toBeCloseTo(0.3, 5)
    expect(pos.get(3)?.width).toBeCloseTo(0.65, 5)
    expect(pos.get(4)?.width).toBeCloseTo(0.65, 5)
    expect(pos.get(1)?.height).toBeCloseTo(0.5, 5)
  })

  it('freezes minmax(min, Nfr) tracks when min exceeds proportional share', () => {
    const children = [box(1), box(2)]
    const pos = computeGridChildrenLayout({
      containerWidth: 1,
      containerHeight: 0.2,
      padding: 0,
      gridTemplateColumns: [{ min: 0.7, max: '1fr' }, '1fr'],
      gridTemplateRows: [0.2],
      justifyContent: JustifyContent.START,
      alignContent: AlignContent.START,
      justifyItems: JustifyItems.STRETCH,
      alignItems: AlignItems.STRETCH,
      children,
    })

    expect(pos.get(1)?.width).toBeCloseTo(0.7, 5)
    expect(pos.get(2)?.width).toBeCloseTo(0.3, 5)
    expect(pos.get(1)?.x).toBeCloseTo(-0.15, 5)
    expect(pos.get(2)?.x).toBeCloseTo(0.35, 5)
  })

  it('handles explicit placement, spans, internal gaps, and auto flow around occupied cells', () => {
    const children = [
      // Header spans cols 1..3 (3 cols) on row 1
      box(1, { gridColumn: { start: 1, span: 3 }, gridRow: 1 }),
      // Sidebar occupies col 1, rows 2..3 (span 2)
      box(2, { gridColumn: 1, gridRow: { start: 2, end: 4 } }),
      // Auto items flow into (row 2, col 2), (row 2, col 3), (row 3, col 2)
      box(3),
      box(4),
      box(5),
    ]
    const pos = computeGridChildrenLayout({
      containerWidth: 3.2,
      containerHeight: 1.4,
      padding: 0,
      columnGap: 0.1,
      rowGap: 0.1,
      gridTemplateColumns: [1, 1, 1],
      gridTemplateRows: [0.4, 0.4, 0.4],
      justifyContent: JustifyContent.START,
      alignContent: AlignContent.START,
      justifyItems: JustifyItems.STRETCH,
      alignItems: AlignItems.STRETCH,
      children,
    })

    // Header spans full width (3 * 1 + 2 * 0.1 = 3.2)
    expect(pos.get(1)?.width).toBeCloseTo(3.2, 5)
    expect(pos.get(1)?.height).toBeCloseTo(0.4, 5)
    expect(pos.get(1)?.x).toBeCloseTo(0, 5)
    expect(pos.get(1)?.y).toBeCloseTo(0.5, 5)

    // Sidebar spans rows 2 & 3 (0.4 + 0.1 + 0.4 = 0.9)
    expect(pos.get(2)?.width).toBeCloseTo(1, 5)
    expect(pos.get(2)?.height).toBeCloseTo(0.9, 5)
    expect(pos.get(2)?.x).toBeCloseTo(-1.1, 5)
    expect(pos.get(2)?.y).toBeCloseTo(-0.25, 5)

    // Auto item 3 -> (row 2, col 2)
    expect(pos.get(3)?.x).toBeCloseTo(0, 5)
    expect(pos.get(3)?.y).toBeCloseTo(0, 5)

    // Auto item 4 -> (row 2, col 3)
    expect(pos.get(4)?.x).toBeCloseTo(1.1, 5)
    expect(pos.get(4)?.y).toBeCloseTo(0, 5)

    // Auto item 5 -> (row 3, col 2) (skips sidebar in col 1)
    expect(pos.get(5)?.x).toBeCloseTo(0, 5)
    expect(pos.get(5)?.y).toBeCloseTo(-0.5, 5)
  })

  it('supports gridAutoFlow: column with implicit columns', () => {
    const children = [box(1), box(2), box(3)]
    const pos = computeGridChildrenLayout({
      containerWidth: 2,
      containerHeight: 1,
      padding: 0,
      gridTemplateRows: [0.5, 0.5],
      gridAutoColumns: 0.5,
      gridAutoFlow: GridAutoFlow.COLUMN,
      justifyContent: JustifyContent.START,
      alignContent: AlignContent.START,
      justifyItems: JustifyItems.STRETCH,
      alignItems: AlignItems.STRETCH,
      children,
    })

    // col 0: item 1 (row 0), item 2 (row 1); col 1: item 3 (row 0)
    expect(pos.get(1)).toEqual({ x: -0.75, y: 0.25, width: 0.5, height: 0.5 })
    expect(pos.get(2)).toEqual({ x: -0.75, y: -0.25, width: 0.5, height: 0.5 })
    expect(pos.get(3)).toEqual({ x: -0.25, y: 0.25, width: 0.5, height: 0.5 })
  })

  it('distributes extra space with justifyContent and alignContent', () => {
    const children = [box(1), box(2), box(3), box(4)]
    const pos = computeGridChildrenLayout({
      containerWidth: 2,
      containerHeight: 2,
      padding: 0,
      gridTemplateColumns: [0.4, 0.4],
      gridTemplateRows: [0.4, 0.4],
      justifyContent: JustifyContent.SPACE_BETWEEN,
      alignContent: AlignContent.END,
      justifyItems: JustifyItems.STRETCH,
      alignItems: AlignItems.STRETCH,
      children,
    })

    // Cols at left (-1..-0.6) and right (0.6..1)
    // Rows pushed to bottom: row 0 (-0.2..-0.6), row 1 (-0.6..-1.0)
    expect(pos.get(1)?.x).toBeCloseTo(-0.8, 5)
    expect(pos.get(2)?.x).toBeCloseTo(0.8, 5)
    expect(pos.get(1)?.y).toBeCloseTo(-0.4, 5)
    expect(pos.get(3)?.y).toBeCloseTo(-0.8, 5)
  })

  it('respects justifyItems, alignItems, justifySelf, alignSelf, margins, and explicit sizes', () => {
    const children = [
      box(1, {
        width: 0.2,
        height: 0.2,
        hasExplicitWidth: true,
        hasExplicitHeight: true,
        margin: [0.05, 0.05, 0.05, 0.1],
        justifySelf: JustifySelf.START,
        alignSelf: AlignSelf.END,
      }),
      box(2, {
        width: 0.2,
        height: 0.2,
        hasExplicitWidth: false,
        hasExplicitHeight: false,
        maxWidth: 0.6,
        justifySelf: JustifySelf.STRETCH,
        alignSelf: AlignSelf.CENTER,
      }),
    ]
    const pos = computeGridChildrenLayout({
      containerWidth: 2,
      containerHeight: 1,
      padding: 0,
      gridTemplateColumns: [1, 1],
      gridTemplateRows: [1],
      justifyContent: JustifyContent.START,
      alignContent: AlignContent.START,
      justifyItems: JustifyItems.CENTER,
      alignItems: AlignItems.CENTER,
      children,
    })

    // Cell 0: [-1, 0] x [-0.5, 0.5]
    // Item 1: start X -> -1 + 0.1 (marginL) + 0.1 (w/2) = -0.8
    //         end Y   -> -0.5 + 0.05 (marginB) + 0.1 (h/2) = -0.35
    expect(pos.get(1)?.x).toBeCloseTo(-0.8, 5)
    expect(pos.get(1)?.y).toBeCloseTo(-0.35, 5)
    expect(pos.get(1)?.width).toBeCloseTo(0.2, 5)
    expect(pos.get(1)?.height).toBeCloseTo(0.2, 5)

    // Cell 1: [0, 1] x [-0.5, 0.5]
    // Item 2: stretched X clamped by maxWidth 0.6 -> start-aligned at 0.3
    //         center Y -> 0, height 0.2
    expect(pos.get(2)?.width).toBeCloseTo(0.6, 5)
    expect(pos.get(2)?.x).toBeCloseTo(0.3, 5)
    expect(pos.get(2)?.y).toBeCloseTo(0, 5)
    expect(pos.get(2)?.height).toBeCloseTo(0.2, 5)
  })

  it('distributes span > 1 deficit across auto tracks', () => {
    const children = [
      box(1, { width: 1.0, gridColumn: { start: 1, span: 2 }, gridRow: 1 }),
      box(2, { width: 0.2, gridColumn: 1, gridRow: 2 }),
      box(3, { width: 0.2, gridColumn: 2, gridRow: 2 }),
    ]
    const size = measureGridSize({
      availableWidth: Number.POSITIVE_INFINITY,
      availableHeight: Number.POSITIVE_INFINITY,
      columnGap: 0.1,
      rowGap: 0,
      gridTemplateColumns: ['auto', 'auto'],
      children,
    })

    // Cols start at 0.2; span=2 needs 1.0 - 0.1 gap = 0.9 -> 0.45 each
    // Total width = 0.45 + 0.45 + 0.1 = 1.0
    expect(size.width).toBeCloseTo(1.0, 5)
  })

  it('preserves fr proportions when measuring an auto-sized container', () => {
    const children = [
      box(1, { width: 0.3, height: 0.2 }),
      box(2, { width: 0.4, height: 0.2 }),
    ]
    const size = measureGridSize({
      availableWidth: Number.POSITIVE_INFINITY,
      availableHeight: Number.POSITIVE_INFINITY,
      columnGap: 0.1,
      gridTemplateColumns: ['1fr', '2fr'],
      children,
    })

    // unit = max(0.3/1, 0.4/2) = 0.3 -> col0=0.3, col1=0.6, gap=0.1 -> 1.0
    expect(size.width).toBeCloseTo(1.0, 5)
    expect(size.height).toBeCloseTo(0.2, 5)
  })

  it('handles defensive edge cases and reuses BoxPosition objects in out Map', () => {
    const emptySize = measureGridSize({
      availableWidth: Number.POSITIVE_INFINITY,
      availableHeight: Number.POSITIVE_INFINITY,
      columnGap: 0.1,
      gridTemplateColumns: [0.4, 0.6],
      children: [],
    })

    expect(emptySize.width).toBeCloseTo(1.1, 5)
    expect(emptySize.height).toBe(0)

    const out = new Map<number, BoxPosition>()
    const children = [
      box(1, { gridColumn: { start: 3, end: 1 }, gridRow: 0 }),
      box(2, { gridColumn: { span: 0 }, gridRow: { end: 2 } }),
    ]

    computeGridChildrenLayout({
      containerWidth: 2,
      containerHeight: 1,
      padding: 0,
      columnGap: -0.5,
      rowGap: -0.2,
      gridTemplateColumns: -3,
      gridTemplateRows: ['0fr', { min: 0.5, max: 0.2 }],
      justifyContent: JustifyContent.START,
      alignContent: AlignContent.START,
      justifyItems: JustifyItems.STRETCH,
      alignItems: AlignItems.STRETCH,
      children,
      out,
    })

    const firstPosRef = out.get(1)

    expect(firstPosRef).toBeDefined()
    expect(Number.isFinite(firstPosRef!.x)).toBe(true)
    expect(Number.isFinite(firstPosRef!.y)).toBe(true)

    // Re-running with the same out Map must mutate in place
    computeGridChildrenLayout({
      containerWidth: 2,
      containerHeight: 1,
      padding: 0,
      gridTemplateColumns: 2,
      justifyContent: JustifyContent.START,
      alignContent: AlignContent.START,
      justifyItems: JustifyItems.STRETCH,
      alignItems: AlignItems.STRETCH,
      children,
      out,
    })

    expect(out.get(1)).toBe(firstPosRef)
  })
})
