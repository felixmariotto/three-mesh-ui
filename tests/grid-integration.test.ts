import { Texture } from 'three'
import { describe, expect, it } from 'vitest'
import {
  AlignContent,
  AlignItems,
  Block,
  createUIContext,
  Display,
  JustifyContent,
  JustifySelf,
  Text,
  type FontJson,
} from 'three-vr-ui'
import robotoJson from '../examples/assets/Roboto-msdf.json'

describe('Block grid layout two-pass integration', () => {
  it('lays out a 2x2 grid with fixed width and auto height', () => {
    const context = createUIContext()
    const grid = new Block({
      context,
      display: Display.GRID,
      width: 2.1,
      padding: 0.1,
      columnGap: 0.1,
      rowGap: 0.2,
      gridTemplateColumns: 2,
      gridAutoRows: 0.3,
    })
    const c1 = new Block({ context })
    const c2 = new Block({ context })
    const c3 = new Block({ context })
    const c4 = new Block({ context })

    grid.add(c1, c2, c3, c4)
    context.update()

    // innerWidth = 2.1 - 0.2 = 1.9; 2 cols with 0.1 gap -> 0.9 each
    // height = 0.1 + 0.3 + 0.2 + 0.3 + 0.1 = 1.0
    expect(grid.getWidth()).toBeCloseTo(2.1, 5)
    expect(grid.getHeight()).toBeCloseTo(1.0, 5)

    expect(c1.getWidth()).toBeCloseTo(0.9, 5)
    expect(c1.getHeight()).toBeCloseTo(0.3, 5)
    expect(c1.position.x).toBeCloseTo(-0.5, 5)
    expect(c1.position.y).toBeCloseTo(0.25, 5)

    expect(c2.position.x).toBeCloseTo(0.5, 5)
    expect(c2.position.y).toBeCloseTo(0.25, 5)

    expect(c3.position.x).toBeCloseTo(-0.5, 5)
    expect(c3.position.y).toBeCloseTo(-0.25, 5)

    expect(c4.position.x).toBeCloseTo(0.5, 5)
    expect(c4.position.y).toBeCloseTo(-0.25, 5)
  })

  it('defaults alignItems to stretch in grid while keeping center in flex', () => {
    const context = createUIContext()
    const grid = new Block({
      context,
      display: Display.GRID,
      width: 1,
      height: 1,
      gridTemplateColumns: ['1fr'],
      gridTemplateRows: ['1fr'],
    })
    const gridChild = new Block({ context, width: 0.4 })

    grid.add(gridChild)

    const flex = new Block({
      context,
      width: 1,
      height: 1,
      contentDirection: 'row',
    })
    const flexChild = new Block({ context, width: 0.4, height: 0.2 })

    flex.add(flexChild)
    context.update()

    // Grid child has auto height -> stretched to 1.0 by default
    expect(gridChild.getHeight()).toBeCloseTo(1, 5)
    // Flex child stays centered at its explicit 0.2 height
    expect(flexChild.getHeight()).toBeCloseTo(0.2, 5)
    expect(flexChild.position.y).toBeCloseTo(0, 5)

    // Explicit alignItems: 'center' on grid overrides default stretch
    grid.set({ alignItems: AlignItems.CENTER })
    gridChild.set({ height: 0.25 })
    context.update()

    expect(gridChild.getHeight()).toBeCloseTo(0.25, 5)
    expect(gridChild.position.y).toBeCloseTo(0, 5)
  })

  it('supports dynamic .set() switching between flex and grid and updating spans', () => {
    const context = createUIContext()
    const container = new Block({
      context,
      width: 2,
      height: 1,
      contentDirection: 'row',
    })
    const a = new Block({ context, width: 0.5, height: 0.4 })
    const b = new Block({ context, width: 0.5, height: 0.4 })

    container.add(a, b)
    context.update()

    // Initially flex row: a at -0.75, b at -0.25
    expect(a.position.x).toBeCloseTo(-0.75, 5)
    expect(b.position.x).toBeCloseTo(-0.25, 5)

    // Switch to grid with 2 equal columns
    container.set({
      display: Display.GRID,
      gridTemplateColumns: 2,
      gridTemplateRows: [0.5, 0.5],
      justifyContent: JustifyContent.START,
      alignContent: AlignContent.START,
    })
    context.update()

    // Grid cells: col 0 [-1..0], col 1 [0..1]
    // Explicit-width items under justifyItems: 'stretch' align to cell start
    expect(a.position.x).toBeCloseTo(-0.75, 5)
    expect(b.position.x).toBeCloseTo(0.25, 5)

    // Update child a to span both columns
    a.set({
      width: undefined,
      gridColumn: { start: 1, span: 2 },
      justifySelf: JustifySelf.STRETCH,
    })
    context.update()

    expect(a.getWidth()).toBeCloseTo(2, 5)
    expect(a.position.x).toBeCloseTo(0, 5)
    // b (explicit height 0.4) moves to row 1 [0..-0.5], start-aligned at -0.2
    expect(b.position.y).toBeCloseTo(-0.2, 5)
  })

  it('supports nested grids and intrinsic auto-sizing', () => {
    const context = createUIContext()
    const outer = new Block({
      context,
      display: Display.GRID,
      padding: 0.1,
      columnGap: 0.1,
      gridTemplateColumns: ['auto', 'auto'],
    })
    const left = new Block({ context, width: 0.4, height: 0.5 })
    const nested = new Block({
      context,
      display: Display.GRID,
      columnGap: 0.05,
      gridTemplateColumns: [0.2, 0.2],
      gridAutoRows: 0.25,
    })

    nested.add(
      new Block({ context }),
      new Block({ context }),
      new Block({ context }),
    )
    outer.add(left, nested)
    context.update()

    // Nested: width = 0.2 + 0.05 + 0.2 = 0.45, height = 0.25 + 0.25 = 0.5
    expect(nested.getWidth()).toBeCloseTo(0.45, 5)
    expect(nested.getHeight()).toBeCloseTo(0.5, 5)
    // Outer: width = 0.1 + 0.4 + 0.1 + 0.45 + 0.1 = 1.15, height = 0.7
    expect(outer.getWidth()).toBeCloseTo(1.15, 5)
    expect(outer.getHeight()).toBeCloseTo(0.7, 5)
  })

  it('supports mixed content (Block + direct Text) inside a grid container', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'roboto',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const grid = new Block({
      context,
      display: Display.GRID,
      width: 1.6,
      padding: 0.05,
      columnGap: 0.1,
      gridTemplateColumns: [0.6, '1fr'],
      fontFamily: 'roboto',
      fontSize: 0.08,
    })
    const card = new Block({ context, height: 0.3 })
    const directText = new Text({ context, content: 'Grid Label' })

    grid.add(card, directText)
    context.update()

    expect(card.getWidth()).toBeCloseTo(0.6, 5)
    expect(grid.lines).toBeDefined()
    expect(grid.lines!.length).toBeGreaterThan(0)
    expect(grid.getHeight()).toBeGreaterThanOrEqual(0.4)
  })
})
