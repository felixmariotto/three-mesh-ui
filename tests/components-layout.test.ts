import { Color, Object3D, Texture } from 'three'
import { describe, expect, it, vi } from 'vitest'
import ThreeMeshUI, {
  Block,
  createUIContext,
  DirtyFlag,
  disposeSharedFrameGeometry,
  getSharedFrameGeometry,
  InlineBlock,
  Keyboard,
  Text,
  type FontJson,
} from 'three-mesh-ui'
import robotoJson from '../examples/assets/Roboto-msdf.json'

describe('Block, InlineBlock, Text and layout lifecycle', () => {
  it('creates Object3D instances and runs onAfterUpdate during update()', () => {
    const container = new Block({
      width: 1.2,
      height: 0.6,
      padding: 0.05,
    })
    const inlineIcon = new InlineBlock({
      width: 0.2,
      height: 0.2,
    })
    const label = new Text({
      content: 'MeshUI',
    })
    const afterUpdateSpy = vi.fn()

    container.onAfterUpdate = afterUpdateSpy
    expect(container).toBeInstanceOf(Object3D)
    expect(inlineIcon).toBeInstanceOf(Object3D)
    expect(label).toBeInstanceOf(Object3D)

    ThreeMeshUI.update()

    expect(afterUpdateSpy).toHaveBeenCalledTimes(1)
    expect(container.getWidth()).toBeCloseTo(1.2)
    expect(container.getHeight()).toBeCloseTo(0.6)
  })

  it('positions child blocks vertically in column direction and horizontally in row direction', () => {
    const parentColumn = new Block({
      width: 2,
      height: 2,
      contentDirection: 'column',
      justifyContent: 'center',
    })
    const topChild = new Block({ width: 0.5, height: 0.4 })
    const bottomChild = new Block({ width: 0.5, height: 0.4 })

    parentColumn.add(topChild, bottomChild)
    ThreeMeshUI.update()

    expect(topChild.position.y).toBeGreaterThan(bottomChild.position.y)
    expect(topChild.position.x).toBeCloseTo(0)
    expect(bottomChild.position.x).toBeCloseTo(0)

    parentColumn.set({ contentDirection: 'row' })
    ThreeMeshUI.update()

    expect(topChild.position.x).toBeLessThan(bottomChild.position.x)
    expect(topChild.position.y).toBeCloseTo(0)
    expect(bottomChild.position.y).toBeCloseTo(0)
  })

  it('applies interactive states via setupState and setState and disposes resources on clear()', () => {
    const idleColor = new Color(0x222222)
    const hoveredColor = new Color(0xff8800)
    const onHover = vi.fn()
    const button = new Block({
      width: 0.8,
      height: 0.3,
      backgroundColor: idleColor,
    })
    const childBlock = new Block({ width: 0.2, height: 0.1 })

    button.add(childBlock)
    button.setupState({
      state: 'idle',
      attributes: { backgroundColor: idleColor },
    })
    button.setupState({
      state: 'hovered',
      attributes: { backgroundColor: hoveredColor },
      onSet: onHover,
    })

    button.setState('hovered')
    ThreeMeshUI.update()

    expect(onHover).toHaveBeenCalledTimes(1)

    const frameMesh = button.frame as Object3D & {
      geometry: { dispose: () => void }
      material: { dispose: () => void }
    }
    const geometryDisposeSpy = vi.spyOn(frameMesh.geometry, 'dispose')
    const materialDisposeSpy = vi.spyOn(frameMesh.material, 'dispose')

    expect(button.clear()).toBe(button)
    expect(geometryDisposeSpy).not.toHaveBeenCalled()
    expect(materialDisposeSpy).toHaveBeenCalled()
  })

  it('shares a single Frame geometry across blocks and protects it on dispose', () => {
    const blockA = new Block({ width: 1, height: 0.5 })
    const blockB = new Block({ width: 0.4, height: 0.2 })
    const inlineBlock = new InlineBlock({ width: 0.2, height: 0.2 })
    const sharedGeom = getSharedFrameGeometry()

    expect(blockA.frame.geometry).toBe(sharedGeom)
    expect(blockB.frame.geometry).toBe(sharedGeom)
    expect(inlineBlock.frame.geometry).toBe(sharedGeom)

    const geomDisposeSpy = vi.spyOn(sharedGeom, 'dispose')

    blockA.dispose()
    expect(geomDisposeSpy).not.toHaveBeenCalled()
    expect(blockB.frame.geometry).toBe(sharedGeom)

    blockB.dispose()
    inlineBlock.dispose()
    disposeSharedFrameGeometry()
    expect(geomDisposeSpy).toHaveBeenCalledTimes(1)

    const blockC = new Block({ width: 1, height: 1 })

    expect(blockC.frame.geometry).not.toBe(sharedGeom)
    blockC.dispose()
  })

  it('keeps coplanar layers at z=0 by default and separates depth with polygonOffset and hierarchical renderOrder', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'LayerTestFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const root = new Block({
      context,
      width: 1,
      height: 0.5,
      fontFamily: 'LayerTestFont',
      fontTexture: texture,
    })
    const button = new Block({
      context,
      width: 0.4,
      height: 0.15,
      offset: 0.035,
    })
    const flatChild = new Block({
      context,
      width: 0.4,
      height: 0.15,
    })
    const label = new Text({
      context,
      content: 'next',
    })

    button.add(label)
    root.add(button, flatChild)
    context.scheduler.update()

    // Explicit offset is preserved, default offset is 0 (coplanar)
    expect(button.position.z).toBeCloseTo(0.035)
    expect(flatChild.position.z).toBe(0)
    expect(label.position.z).toBe(0)

    // Hierarchical renderOrder (never Infinity)
    expect(root.frame.renderOrder).toBe(0)
    expect(button.frame.renderOrder).toBe(2)
    expect(flatChild.frame.renderOrder).toBe(2)
    expect(label.textContent?.renderOrder).toBe(5)

    // Depth-layered polygonOffset and text depthWrite=false
    const rootMaterial = root.materials.getBackgroundMaterial()
    const buttonMaterial = button.materials.getBackgroundMaterial()
    const textMaterial = label.materials.getTextMaterial()

    expect(rootMaterial.polygonOffset).toBe(false)
    expect(buttonMaterial.polygonOffset).toBe(true)
    expect(buttonMaterial.polygonOffsetFactor).toBe(-4)
    expect(buttonMaterial.polygonOffsetUnits).toBe(-8)

    expect(textMaterial.depthWrite).toBe(false)
    expect(textMaterial.polygonOffset).toBe(true)
    expect(textMaterial.polygonOffsetFactor).toBe(-10)
    expect(textMaterial.polygonOffsetUnits).toBe(-20)

    root.dispose()
  })

  it('initializes InlineBlock inline boxes properly without stacking at origin', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'InlineLayoutFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const container = new Block({
      context,
      width: 1.7,
      height: 0.95,
      padding: 0.05,
      justifyContent: 'center',
      textAlign: 'left',
      fontFamily: 'InlineLayoutFont',
      fontTexture: texture,
      fontSize: 0.07,
      interLine: 0.05,
    })
    const iconA = new InlineBlock({ context, width: 0.4, height: 0.2 })
    const iconB = new InlineBlock({ context, width: 0.4, height: 0.2 })

    expect(iconA.isBlock).toBe(false)
    expect(iconA.isInlineBlock).toBe(true)
    expect(iconA.isBoxComponent).toBe(false)

    container.add(
      new Text({ context, content: 'Line one : ' }),
      iconA,
      new Text({ context, content: '\nLine two : ' }),
      iconB,
    )
    context.scheduler.update()

    expect(container.childrenBoxes).toHaveLength(0)
    expect(iconA.inlines).not.toBeNull()
    expect(iconB.inlines).not.toBeNull()
    expect(iconA.position.y).toBeGreaterThan(iconB.position.y)
    expect(Math.abs(iconA.position.y - iconB.position.y)).toBeGreaterThan(0.2)

    container.dispose()
  })

  it('auto-sizes Block with gap and per-side padding/margin', () => {
    const context = createUIContext()
    const container = new Block({
      context,
      contentDirection: 'row',
      padding: [0.1, 0.2, 0.3, 0.4],
      gap: 0.15,
    })
    const childA = new Block({ context, width: 0.5, height: 0.2 })
    const childB = new Block({ context, width: 0.5, height: 0.2 })

    container.add(childA, childB)
    context.scheduler.update()

    // Width = 0.5 + 0.5 + gap(0.15) + padLeft(0.4) + padRight(0.2) = 1.75
    expect(container.getWidth()).toBeCloseTo(1.75)
    // Height = 0.2 + padTop(0.1) + padBottom(0.3) = 0.6
    expect(container.getHeight()).toBeCloseTo(0.6)
    expect(childB.position.x - childA.position.x).toBeCloseTo(0.65)

    container.dispose()
  })

  it('scales small VR buttons with proportional bestFit tolerance and respects horizontal nowrap bounds', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'BestFitFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const smallButton = new Block({
      context,
      width: 0.6,
      height: 0.1,
      padding: 0.01,
      bestFit: 'grow',
      fontFamily: 'BestFitFont',
      fontTexture: texture,
    })
    const smallLabel = new Text({
      context,
      content: 'OK',
      fontSize: 0.02,
    })

    smallButton.add(smallLabel)

    const nowrapPanel = new Block({
      context,
      width: 0.35,
      height: 0.4,
      padding: 0.02,
      whiteSpace: 'nowrap',
      bestFit: 'shrink',
      fontFamily: 'BestFitFont',
      fontTexture: texture,
    })
    const nowrapLabel = new Text({
      context,
      content: 'Horizontal overflow guard',
      fontSize: 0.08,
    })

    nowrapPanel.add(nowrapLabel)
    context.scheduler.update()

    // Small button innerHeight is 0.08 (interLine 0.01 + lineHeight ~0.07)
    expect(smallLabel.fitFontSize).toBeDefined()
    expect(smallLabel.fitFontSize!).toBeGreaterThan(0.038)
    expect(smallButton.lines!.height).toBeGreaterThan(0.078)
    expect(smallButton.lines!.height).toBeLessThanOrEqual(0.08)

    // Nowrap panel innerWidth is 0.31 => must shrink horizontally to fit
    expect(nowrapLabel.fitFontSize).toBeDefined()
    expect(nowrapLabel.fitFontSize!).toBeLessThan(0.08)
    expect(nowrapPanel.lines!.width).toBeLessThanOrEqual(0.31)

    // Disabling bestFit restores base fontSize metrics cleanly
    nowrapPanel.set({ bestFit: 'none' })
    context.scheduler.update()

    expect(nowrapLabel.fitFontSize).toBeUndefined()
    expect(nowrapLabel.inlines![0].fontSize).toBeCloseTo(0.08)

    smallButton.dispose()
    nowrapPanel.dispose()
  })

  it('accounts for InlineBlock siblings on first bestFit pass and avoids duplicate Text parse', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'BestFitInlineFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const badge = new Block({
      context,
      width: 0.45,
      height: 0.28,
      padding: 0.02,
      interLine: 0.01,
      bestFit: 'shrink',
      fontFamily: 'BestFitInlineFont',
      fontTexture: texture,
    })
    const icon = new InlineBlock({
      context,
      width: 0.38,
      height: 0.18,
    })
    const label = new Text({
      context,
      content: 'Wrapped under icon',
      fontSize: 0.07,
    })

    badge.add(icon, label)

    const parseSpy = vi.spyOn(label, 'parseParams')

    context.scheduler.update()

    // Inner height is 0.24; icon (0.18) + text at 0.07 exceeds 0.24
    expect(badge.lines!.height).toBeLessThanOrEqual(0.24)
    expect(label.fitFontSize!).toBeLessThan(0.07)
    // Text.parseParams should not run redundantly after Block.applyBestFit
    expect(parseSpy).not.toHaveBeenCalled()

    badge.dispose()
  })

  it('propagates inherited fontSize changes, nested add/remove relayouts, and avoids extra Text frame dirtying', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'HierarchyFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const grandparent = new Block({
      context,
      padding: 0.1,
      fontFamily: 'HierarchyFont',
      fontTexture: texture,
      fontSize: 0.05,
    })
    const middleRow = new Block({
      context,
      contentDirection: 'row',
      gap: 0.1,
    })
    const itemA = new Block({ context, width: 0.4, height: 0.2 })
    const labelA = new Text({ context, content: 'A' })
    const textAfterUpdate = vi.fn()

    labelA.onAfterUpdate = textAfterUpdate
    itemA.add(labelA)
    middleRow.add(itemA)
    grandparent.add(middleRow)
    context.update()

    expect(grandparent.frame.scale.x).toBeCloseTo(0.6)
    expect(labelA.inlines?.[0]?.fontSize).toBeCloseTo(0.05)
    expect(textAfterUpdate).toHaveBeenCalledTimes(1)

    // Second idle update must NOT re-run Text layout from mesh attachment
    context.update()
    expect(textAfterUpdate).toHaveBeenCalledTimes(1)

    // Inherited fontSize mutation on grandparent re-parses descendant Text
    grandparent.set({ fontSize: 0.14 })
    context.update()
    expect(labelA.inlines?.[0]?.fontSize).toBeCloseTo(0.14)

    // Nested add() resizes auto-sized grandparent frame
    const itemB = new Block({ context, width: 0.5, height: 0.2 })

    middleRow.add(itemB)
    context.update()
    // 0.4 + 0.1(gap) + 0.5 + 0.2(grandparent padding) = 1.2
    expect(grandparent.frame.scale.x).toBeCloseTo(1.2)

    // Nested remove() shrinks auto-sized grandparent frame back to 0.6
    middleRow.remove(itemB)
    context.update()
    expect(grandparent.frame.scale.x).toBeCloseTo(0.6)

    itemB.dispose()
    grandparent.dispose()
  })

  it('positions Keyboard inside a Flex Block container', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'KeyboardFlexFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const host = new Block({
      context,
      width: 2,
      height: 1.2,
      justifyContent: 'end',
      alignItems: 'end',
    })
    const keyboard = new Keyboard({
      context,
      width: 1,
      height: 0.4,
      margin: 0,
      padding: 0,
      offset: 0.025,
      fontFamily: 'KeyboardFlexFont',
      fontTexture: texture,
    })

    host.add(keyboard)
    context.update()

    expect(keyboard.position.x).toBeCloseTo(0.5)
    expect(keyboard.position.y).toBeCloseTo(-0.4)
    expect(keyboard.position.z).toBeCloseTo(0.025)

    host.dispose()
  })

  it('grows wrapped multiline bestFit text, guards empty content, and clears fitFontSize on reparenting', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'BestFitEdgeFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    // 1. Wrapped paragraph whose line width lands near innerWidth (0.50)
    const tallPanel = new Block({
      context,
      width: 0.54,
      height: 0.8,
      padding: 0.02,
      bestFit: 'grow',
      fontFamily: 'BestFitEdgeFont',
      fontTexture: texture,
    })
    const wrappedText = new Text({
      context,
      content: 'aa bb cc dd ee ff gg hh ii jj',
      fontSize: 0.04,
    })

    tallPanel.add(wrappedText)

    // 2. Empty text inside bestFit: 'auto' must not runaway to huge multiplier
    const dynamicBox = new Block({
      context,
      width: 0.6,
      height: 0.2,
      padding: 0.02,
      bestFit: 'auto',
      fontFamily: 'BestFitEdgeFont',
      fontTexture: texture,
    })
    const dynamicText = new Text({
      context,
      content: '',
      fontSize: 0.05,
    })

    dynamicBox.add(dynamicText)
    context.update()

    // Wrapped text must grow well above 0.04 to fill tall 0.76 innerHeight
    expect(wrappedText.fitFontSize!).toBeGreaterThan(0.07)
    expect(tallPanel.lines!.height).toBeLessThanOrEqual(0.76)

    // Empty text must not have runaway fitFontSize
    expect(dynamicText.fitFontSize).toBeUndefined()

    dynamicText.set({ content: 'Ready' })
    context.update()
    expect(dynamicText.fitFontSize!).toBeGreaterThan(0.05)
    expect(dynamicBox.lines!.height).toBeLessThanOrEqual(0.16)

    // 3. Reparenting Text from bestFit: 'shrink' to normal clears fitFontSize
    const shrinkBox = new Block({
      context,
      width: 0.3,
      height: 0.12,
      padding: 0.01,
      bestFit: 'shrink',
      fontFamily: 'BestFitEdgeFont',
      fontTexture: texture,
    })
    const normalBox = new Block({
      context,
      width: 1.5,
      height: 0.5,
      fontSize: 0.11,
      fontFamily: 'BestFitEdgeFont',
      fontTexture: texture,
    })
    const movableText = new Text({
      context,
      content: 'Shrink me first then move me',
    })

    shrinkBox.add(movableText)
    context.update()
    expect(movableText.fitFontSize!).toBeLessThan(0.05)

    normalBox.add(movableText)
    context.update()
    expect(movableText.fitFontSize).toBeUndefined()
    expect(movableText.inlines?.[0]?.fontSize).toBeCloseTo(0.11)

    tallPanel.dispose()
    dynamicBox.dispose()
    shrinkBox.dispose()
    normalBox.dispose()
  })

  it('measures 4-level auto-sized Block hierarchies in a single O(N) pass', () => {
    const context = createUIContext()
    const l0 = new Block({ context, padding: 0.05 })
    const l1 = new Block({ context, padding: 0.05 })
    const l2 = new Block({ context, padding: 0.05 })
    const l3 = new Block({ context, width: 0.4, height: 0.2 })

    l2.add(l3)
    l1.add(l2)
    l0.add(l1)
    context.update()

    const m0 = vi.spyOn(l0, 'measureLayout')
    const m1 = vi.spyOn(l1, 'measureLayout')
    const m2 = vi.spyOn(l2, 'measureLayout')
    const m3 = vi.spyOn(l3, 'measureLayout')
    const l3GetWidth = vi.spyOn(l3, 'getWidth')

    l3.set({ width: 0.8 })
    context.update()

    expect(m0).toHaveBeenCalledTimes(1)
    expect(m1).toHaveBeenCalledTimes(1)
    expect(m2).toHaveBeenCalledTimes(1)
    expect(m3).toHaveBeenCalledTimes(1)
    // l0 width = 0.8 + 3 * (0.05 * 2) = 1.1
    expect(l0.getWidth()).toBeCloseTo(1.1)
    expect(l0.frame.scale.x).toBeCloseTo(1.1)
    // l3.getWidth is not called exponentially by ancestor measure passes
    expect(l3GetWidth.mock.calls.length).toBeLessThanOrEqual(3)

    l0.dispose()
  })

  it('stretches auto-width Block children end-to-end and fits stretched bestFit text', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'StretchFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const autoColumn = new Block({
      context,
      padding: [0.02, 0.05],
      contentDirection: 'column',
      alignItems: 'stretch',
      fontFamily: 'StretchFont',
      fontTexture: texture,
    })
    const wideSibling = new Block({ context, width: 0.8, height: 0.2 })
    const stretchedAutoChild = new Block({
      context,
      height: 0.2,
      margin: [0, 0.04],
      padding: 0.01,
    })

    stretchedAutoChild.add(new Text({ context, content: 'OK', fontSize: 0.05 }))
    autoColumn.add(wideSibling, stretchedAutoChild)

    const fixedColumn = new Block({
      context,
      width: 0.9,
      padding: [0.02, 0.05],
      contentDirection: 'column',
      alignItems: 'stretch',
      fontFamily: 'StretchFont',
      fontTexture: texture,
    })
    const stretchedBestFitChild = new Block({
      context,
      height: 0.2,
      margin: [0, 0.04],
      padding: 0.01,
      bestFit: 'shrink',
      whiteSpace: 'nowrap',
    })

    stretchedBestFitChild.add(
      new Text({
        context,
        content: 'Long stretched button label that must shrink',
        fontSize: 0.08,
      }),
    )
    fixedColumn.add(stretchedBestFitChild)
    context.update()

    // Auto column innerWidth = 0.8 (from wideSibling); minus [0, 0.04] = 0.72
    expect(stretchedAutoChild.getWidth()).toBeCloseTo(0.72)
    expect(stretchedAutoChild.frame.scale.x).toBeCloseTo(0.72)

    // Fixed column innerWidth = 0.8; bestFit shrinks nowrap text inside 0.70
    expect(stretchedBestFitChild.getWidth()).toBeCloseTo(0.72)
    expect(stretchedBestFitChild.lines!.width).toBeLessThanOrEqual(0.70)
    expect(warnSpy).not.toHaveBeenCalled()

    warnSpy.mockRestore()
    autoColumn.dispose()
    fixedColumn.dispose()
  })

  it('isolates internal updates at fixed-size Layout Boundaries without relayouting siblings', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'BoundaryFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const hudRoot = new Block({
      context,
      width: 2,
      height: 1.5,
      fontFamily: 'BoundaryFont',
      fontTexture: texture,
    })
    const clockBox = new Block({
      context,
      width: 0.4,
      height: 0.15,
    })
    const clockText = new Text({ context, content: '10:00' })
    const keyboard = new Keyboard({
      context,
      width: 1,
      height: 0.4,
      fontFamily: 'BoundaryFont',
      fontTexture: texture,
    })

    clockBox.add(clockText)
    hudRoot.add(clockBox, keyboard)
    context.update()

    const rootLayoutSpy = vi.spyOn(hudRoot, 'updateLayout')
    const keyLayoutSpy = vi.spyOn(keyboard.keys[0], 'updateLayout')
    const clockLayoutSpy = vi.spyOn(clockBox, 'updateLayout')

    // Inner content change stops at fixed-size clockBox boundary
    clockText.set({ content: '10:01' })
    context.update()

    expect(clockLayoutSpy).toHaveBeenCalledTimes(1)
    expect(rootLayoutSpy).not.toHaveBeenCalled()
    expect(keyLayoutSpy).not.toHaveBeenCalled()

    // Outer-box change (margin) on clockBox propagates up to hudRoot
    clockBox.set({ margin: 0.05 })
    context.update()

    expect(rootLayoutSpy).toHaveBeenCalledTimes(1)

    hudRoot.dispose()
  })

  it('skips MSDFTextRenderer.updateMesh when glyph positions did not change', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'SkipUploadFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const renderer = context.textRenderers.get('MSDF')!
    const updateMeshSpy = vi.spyOn(renderer, 'updateMesh')
    const panel = new Block({
      context,
      width: 1,
      height: 0.4,
      textAlign: 'left',
      fontFamily: 'SkipUploadFont',
      fontTexture: texture,
    })
    const label = new Text({ context, content: 'Stable glyphs' })

    panel.add(label)
    context.update()
    expect(updateMeshSpy).not.toHaveBeenCalled()

    // Relayout without changing glyph coordinates must skip updateMesh
    panel.requestUpdate(DirtyFlag.Layout)
    context.update()
    expect(updateMeshSpy).not.toHaveBeenCalled()

    // Changing textAlign shifts offsetX and triggers exactly one updateMesh
    panel.set({ textAlign: 'right' })
    context.update()
    expect(updateMeshSpy).toHaveBeenCalledTimes(1)

    // Clearing text calls updateMesh once; subsequent relayout skips it
    label.set({ content: '' })
    context.update()
    expect(updateMeshSpy).toHaveBeenCalledTimes(2)

    panel.requestUpdate(DirtyFlag.Layout)
    context.update()
    expect(updateMeshSpy).toHaveBeenCalledTimes(2)

    panel.dispose()
  })

  it('preserves InlineBlock offset on inner padding update and clears stretched size on detach', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'EdgeFixFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    // 1. Fixed-size InlineBlock preserves parent-computed inline position
    const container = new Block({
      context,
      width: 1.6,
      height: 0.6,
      padding: 0.04,
      textAlign: 'left',
      fontFamily: 'EdgeFixFont',
      fontTexture: texture,
      fontSize: 0.06,
    })
    const icon = new InlineBlock({ context, width: 0.2, height: 0.2 })

    container.add(new Text({ context, content: 'Prefix: ' }), icon)
    context.update()

    const initialX = icon.position.x
    const initialY = icon.position.y

    icon.set({ padding: 0.02 })
    context.update()

    expect(icon.position.x).toBeCloseTo(initialX)
    expect(icon.position.y).toBeCloseTo(initialY)

    // 2. Detaching a stretched child clears stale stretched layoutWidth
    const stretchHost = new Block({
      context,
      width: 1.0,
      height: 0.6,
      contentDirection: 'column',
      alignItems: 'stretch',
    })
    const autoChild = new Block({ context, height: 0.2 })

    stretchHost.add(autoChild)
    context.update()
    expect(autoChild.getWidth()).toBeCloseTo(1.0)

    stretchHost.remove(autoChild)
    expect(autoChild.getWidth()).toBeCloseTo(0)

    autoChild.dispose()
    stretchHost.dispose()
    container.dispose()
  })

  it('auto-sizes Block around inline Text and InlineBlock content with min/max constraints', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'HugContentFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    // 1. Hug-content chip (both width & height omitted)
    const chip = new Block({
      context,
      padding: [0.02, 0.04],
      fontFamily: 'HugContentFont',
      fontTexture: texture,
      fontSize: 0.06,
    })

    chip.add(
      new InlineBlock({ context, width: 0.1, height: 0.1 }),
      new Text({ context, content: ' Online' }),
    )

    // 2. Fixed-width, auto-height multiline card
    const card = new Block({
      context,
      width: 0.5,
      padding: 0.03,
      fontFamily: 'HugContentFont',
      fontTexture: texture,
      fontSize: 0.06,
    })

    card.add(
      new Text({
        context,
        content: 'Auto-height card wraps long paragraph text cleanly.',
      }),
    )

    // 3. Tooltip with maxWidth (short text stays narrow, long text wraps)
    const shortTooltip = new Block({
      context,
      maxWidth: 0.5,
      padding: 0.02,
      fontFamily: 'HugContentFont',
      fontTexture: texture,
      fontSize: 0.06,
    })
    const longTooltip = new Block({
      context,
      maxWidth: 0.5,
      padding: 0.02,
      fontFamily: 'HugContentFont',
      fontTexture: texture,
      fontSize: 0.06,
    })

    shortTooltip.add(new Text({ context, content: 'Hi' }))
    longTooltip.add(
      new Text({
        context,
        content: 'This tooltip message is long enough to wrap across lines.',
      }),
    )

    // 4. Stretch child capped by maxWidth
    const stretchCol = new Block({
      context,
      width: 1.2,
      height: 0.5,
      contentDirection: 'column',
      alignItems: 'stretch',
    })
    const cappedChild = new Block({
      context,
      height: 0.2,
      maxWidth: 0.5,
    })

    stretchCol.add(cappedChild)
    context.update()

    // Chip hugs inline width & height + padding without warnings
    expect(chip.getWidth()).toBeGreaterThan(0.25)
    expect(chip.getHeight()).toBeGreaterThanOrEqual(0.14)
    expect(chip.frame.scale.x).toBeCloseTo(chip.getWidth())
    expect(chip.frame.scale.y).toBeCloseTo(chip.getHeight())

    // Auto-height card grows to hold wrapped lines
    expect(card.getWidth()).toBeCloseTo(0.5)
    expect(card.lines!.length).toBeGreaterThan(1)
    expect(card.getHeight()).toBeCloseTo(card.lines!.height + 0.06)

    // Short tooltip stays narrower than maxWidth; long tooltip clamps to 0.5
    expect(shortTooltip.getWidth()).toBeLessThan(0.25)
    expect(longTooltip.getWidth()).toBeLessThanOrEqual(0.5)
    expect(longTooltip.lines!.length).toBeGreaterThan(1)
    expect(longTooltip.getHeight()).toBeGreaterThan(shortTooltip.getHeight())

    // Stretched child respects maxWidth
    expect(cappedChild.getWidth()).toBeCloseTo(0.5)
    expect(warnSpy).not.toHaveBeenCalled()

    warnSpy.mockRestore()
    chip.dispose()
    card.dispose()
    shortTooltip.dispose()
    longTooltip.dispose()
    stretchCol.dispose()
  })

  it('lays out mixed Block and inline children in insertion order via Anonymous Inline Runs', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'MixedFlowFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    // 1. Mixed column: Text('Title') -> Block(body) -> Text('Footer')
    const mixedCol = new Block({
      context,
      width: 1.0,
      padding: 0.04,
      gap: 0.05,
      contentDirection: 'column',
      alignItems: 'center',
      fontFamily: 'MixedFlowFont',
      fontTexture: texture,
      fontSize: 0.06,
    })
    const titleText = new Text({ context, content: 'Title' })
    const bodyBlock = new Block({ context, width: 0.6, height: 0.2 })
    const footerText = new Text({ context, content: 'Footer' })

    mixedCol.add(titleText, bodyBlock, footerText)

    // 2. Mixed row: Text('Icon:') + InlineBlock -> Block(action)
    const mixedRow = new Block({
      context,
      padding: 0.02,
      gap: 0.05,
      contentDirection: 'row',
      alignItems: 'center',
      fontFamily: 'MixedFlowFont',
      fontTexture: texture,
      fontSize: 0.05,
    })
    const rowLabel = new Text({ context, content: 'Icon:' })
    const rowIcon = new InlineBlock({ context, width: 0.12, height: 0.12 })
    const actionBox = new Block({ context, width: 0.3, height: 0.2 })

    mixedRow.add(rowLabel, rowIcon, actionBox)
    context.update()

    const titleY = titleText.inlines![0].offsetY
    const footerY = footerText.inlines![0].offsetY

    // Title sits strictly above bodyBlock, and footer sits strictly below it
    expect(titleY).toBeGreaterThan(bodyBlock.position.y + 0.1)
    expect(footerY).toBeLessThan(bodyBlock.position.y - 0.1)
    // Auto height includes body (0.2) + 2 gaps (0.1) + padding (0.08) + runs
    expect(mixedCol.getHeight()).toBeGreaterThan(0.5)

    // In mixed row, inline run (rowLabel + rowIcon) sits strictly left of box
    expect(rowIcon.position.x + 0.06).toBeLessThan(actionBox.position.x - 0.15)
    expect(mixedRow.getWidth()).toBeGreaterThan(0.5)

    mixedCol.dispose()
    mixedRow.dispose()
  })

  it('clamps InlineBlock inlines with min/max, resyncs stretched mixed Blocks, and supports sync mixed sizing', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'P2aEdgeFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    // 1. InlineBlock clamps both inlines[0] and frame dimensions via min/max
    const inlineHost = new Block({
      context,
      width: 1.5,
      height: 0.5,
      fontFamily: 'P2aEdgeFont',
      fontTexture: texture,
    })
    const clampedIcon = new InlineBlock({
      context,
      width: 0.5,
      height: 0.1,
      maxWidth: 0.2,
      minHeight: 0.25,
    })

    inlineHost.add(clampedIcon)
    context.update()

    expect(clampedIcon.inlines![0].width).toBeCloseTo(0.2)
    expect(clampedIcon.getWidth()).toBeCloseTo(0.2)
    expect(clampedIcon.inlines![0].height).toBeCloseTo(0.25)
    expect(clampedIcon.getHeight()).toBeCloseTo(0.25)

    // 2. Stretched mixed Block re-measures runs without overlap
    const outerCol = new Block({
      context,
      width: 0.45,
      padding: 0.02,
      contentDirection: 'column',
      alignItems: 'stretch',
      fontFamily: 'P2aEdgeFont',
      fontTexture: texture,
      fontSize: 0.05,
    })
    const stretchedMixed = new Block({
      context,
      padding: 0.02,
      gap: 0.04,
      contentDirection: 'column',
      alignItems: 'center',
    })
    const longHeader = new Text({
      context,
      content: 'Long mixed header that wraps when stretched narrower',
    })
    const innerBox = new Block({ context, width: 0.2, height: 0.12 })

    stretchedMixed.add(longHeader, innerBox)
    outerCol.add(stretchedMixed)
    context.update()

    const lowestHeaderY = Math.min(
      ...longHeader.inlines!.map((g) => g.offsetY),
    )

    expect(stretchedMixed.getWidth()).toBeCloseTo(0.41)
    expect(lowestHeaderY).toBeGreaterThan(innerBox.position.y + 0.06)

    // 3. Sync getHeight() before update() accounts for mixed run + box + gap
    const syncMixed = new Block({
      context,
      width: 1.0,
      padding: 0.02,
      gap: 0.05,
      contentDirection: 'column',
      fontFamily: 'P2aEdgeFont',
      fontTexture: texture,
      fontSize: 0.05,
    })
    const syncText = new Text({ context, content: 'Sync' })
    const syncBox = new Block({ context, width: 0.4, height: 0.2 })

    syncMixed.add(syncText, syncBox)
    syncText.parseParams()

    // Height must exceed box (0.2) + gap (0.05) + padding (0.04) = 0.29
    expect(syncMixed.getHeight()).toBeGreaterThan(0.29)

    inlineHost.dispose()
    outerCol.dispose()
    syncMixed.dispose()
  })

  it('supports flexGrow, flexShrink, alignSelf, and auto-height flexWrap galleries on Block', () => {
    const context = createUIContext()

    // 1. Header (0.15) + body (flexGrow: 1) + footer (0.1) in height 1.0
    const appShell = new Block({
      context,
      width: 1.0,
      height: 1.0,
      padding: 0.05,
      gap: 0.05,
      contentDirection: 'column',
      alignItems: 'center',
    })
    const header = new Block({ context, width: 0.8, height: 0.15 })
    const body = new Block({
      context,
      height: 0.1,
      flexGrow: 1,
      alignSelf: 'stretch',
    })
    const footer = new Block({
      context,
      width: 0.4,
      height: 0.1,
      alignSelf: 'end',
    })

    appShell.add(header, body, footer)

    // 2. flexShrink: 1 compresses overflowing child; default 0 stays fixed
    const shrinkRow = new Block({
      context,
      width: 0.8,
      height: 0.3,
      contentDirection: 'row',
    })
    const fixedChild = new Block({ context, width: 0.5, height: 0.2 })
    const shrinkChild = new Block({
      context,
      width: 0.5,
      height: 0.2,
      flexShrink: 1,
    })

    shrinkRow.add(fixedChild, shrinkChild)

    // 3. Auto-height flexWrap: 'wrap' gallery (width 1.0, pad 0.05, gap 0.1)
    // innerWidth = 0.9 -> 2 cards of 0.4 on row 1, 3rd wraps to row 2
    const gallery = new Block({
      context,
      width: 1.0,
      padding: 0.05,
      gap: 0.1,
      contentDirection: 'row',
      flexWrap: 'wrap',
    })
    const card1 = new Block({ context, width: 0.4, height: 0.2 })
    const card2 = new Block({ context, width: 0.4, height: 0.2 })
    const card3 = new Block({ context, width: 0.4, height: 0.25 })

    gallery.add(card1, card2, card3)
    context.update()

    // innerHeight = 0.9; header(0.15)+footer(0.1)+2*gap(0.1)=0.35 -> 0.55
    expect(body.getHeight()).toBeCloseTo(0.55)
    expect(body.frame.scale.y).toBeCloseTo(0.55)
    // alignSelf: 'stretch' stretches body width to innerWidth 0.9
    expect(body.getWidth()).toBeCloseTo(0.9)
    // alignSelf: 'end' puts footer right edge at +0.45 -> center at 0.25
    expect(footer.position.x).toBeCloseTo(0.25)

    // flexShrink compresses shrinkChild to 0.3 while fixedChild stays 0.5
    expect(fixedChild.getWidth()).toBeCloseTo(0.5)
    expect(shrinkChild.getWidth()).toBeCloseTo(0.3)

    // Gallery auto-height = pad(0.1) + row1(0.2) + gap(0.1) + row2(0.25) = 0.65
    expect(gallery.getHeight()).toBeCloseTo(0.65)
    expect(card1.position.y).toBeGreaterThan(card3.position.y)

    appShell.dispose()
    shrinkRow.dispose()
    gallery.dispose()
  })

  it('positions InlineBlock with verticalAlign and asymmetric margin without distorting Frame scale', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'InlineAlignFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const lineBox = new Block({
      context,
      width: 2.0,
      height: 0.5,
      textAlign: 'left',
      fontFamily: 'InlineAlignFont',
      fontTexture: texture,
      fontSize: 0.16,
    })
    const topIcon = new InlineBlock({
      context,
      width: 0.08,
      height: 0.08,
      verticalAlign: 'top',
    })
    const middleIcon = new InlineBlock({
      context,
      width: 0.08,
      height: 0.08,
      verticalAlign: 'middle',
      margin: [0.01, 0.05, 0.02, 0.03],
    })
    const bottomIcon = new InlineBlock({
      context,
      width: 0.08,
      height: 0.08,
      verticalAlign: 'bottom',
    })
    const afterText = new Text({ context, content: 'End' })

    lineBox.add(
      new Text({ context, content: 'Big' }),
      topIcon,
      middleIcon,
      bottomIcon,
      afterText,
    )
    context.update()

    // Vertical order: top > middle > bottom
    expect(topIcon.position.y).toBeGreaterThan(middleIcon.position.y)
    expect(middleIcon.position.y).toBeGreaterThan(bottomIcon.position.y)

    // Margin reserves 0.16x0.11 outer box while frame stays 0.08x0.08
    expect(middleIcon.frame.scale.x).toBeCloseTo(0.08)
    expect(middleIcon.frame.scale.y).toBeCloseTo(0.08)
    expect(middleIcon.inlines![0].width).toBeCloseTo(0.16)
    expect(middleIcon.inlines![0].height).toBeCloseTo(0.11)
    expect(bottomIcon.position.x - middleIcon.position.x).toBeCloseTo(0.13)

    // Dynamic verticalAlign change triggers parent inline reflow
    const beforeY = topIcon.position.y

    topIcon.set({ verticalAlign: 'bottom' })
    context.update()
    expect(topIcon.position.y).toBeLessThan(beforeY)

    lineBox.dispose()
  })

  it('preserves flexed and stretched sizes across internal updates and wraps mixed blocks', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'FlexEdgeFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    // 1. flexGrow child with explicit size keeps grown width on inner update
    const flexHost = new Block({
      context,
      width: 2.0,
      height: 0.6,
      contentDirection: 'row',
      fontFamily: 'FlexEdgeFont',
      fontTexture: texture,
    })
    const flexChild = new Block({
      context,
      width: 0.4,
      height: 0.4,
      flexGrow: 1,
    })

    flexHost.add(flexChild)
    context.update()
    expect(flexChild.getWidth()).toBeCloseTo(2.0)

    flexChild.set({ padding: 0.05 })
    context.update()
    expect(flexChild.getWidth()).toBeCloseTo(2.0)

    // 2. Row child with flexGrow + alignSelf: 'stretch' keeps stretched height
    const stretchRow = new Block({
      context,
      width: 1.5,
      height: 0.5,
      contentDirection: 'row',
      alignItems: 'center',
      fontFamily: 'FlexEdgeFont',
      fontTexture: texture,
      fontSize: 0.05,
    })
    const stretchedTextBox = new Block({
      context,
      width: 0.3,
      flexGrow: 1,
      alignSelf: 'stretch',
    })

    stretchedTextBox.add(new Text({ context, content: 'Stretched box' }))
    stretchRow.add(stretchedTextBox)
    context.update()
    expect(stretchedTextBox.getWidth()).toBeCloseTo(1.5)
    expect(stretchedTextBox.getHeight()).toBeCloseTo(0.5)

    // 3. Mixed Block with flexWrap: 'wrap' auto-sizes across wrapped rows
    const mixedWrap = new Block({
      context,
      width: 0.6,
      gap: 0.05,
      contentDirection: 'row',
      flexWrap: 'wrap',
      fontFamily: 'FlexEdgeFont',
      fontTexture: texture,
      fontSize: 0.05,
    })

    mixedWrap.add(
      new Text({ context, content: 'Label' }),
      new Block({ context, width: 0.4, height: 0.2 }),
      new Block({ context, width: 0.4, height: 0.25 }),
    )
    context.update()

    // Wraps into at least 2 rows => height >= 0.2 + 0.05 + 0.25 = 0.5
    expect(mixedWrap.getHeight()).toBeGreaterThanOrEqual(0.49)

    flexHost.dispose()
    stretchRow.dispose()
    mixedWrap.dispose()
  })

  it('grows auto-height column parent around flexWrap child and keeps auto-width text chips single-line', () => {
    const context = createUIContext()
    const texture = new Texture()

    context.fonts.addFont({
      name: 'WrapFixFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const panel = new Block({
      context,
      width: 1.45,
      padding: 0.06,
      gap: 0.05,
      contentDirection: 'column',
      alignItems: 'stretch',
      fontFamily: 'WrapFixFont',
      fontTexture: texture,
      fontSize: 0.045,
    })
    const title = new Block({
      context,
      padding: [0.03, 0.06],
    })

    title.add(new Text({ context, content: 'flexWrap + Hug Content' }))

    const chipGrid = new Block({
      context,
      padding: 0.04,
      gap: 0.03,
      contentDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'start',
      alignItems: 'center',
    })
    const labels = [
      'WebXR',
      'Flexbox',
      'Auto-Sizing',
      'minWidth',
      'maxWidth',
      'flexWrap',
      'alignSelf',
      'InlineBlock',
      'Zero-Alloc',
    ]
    const chips: Block[] = []

    for (const label of labels) {
      const chip = new Block({
        context,
        padding: [0.025, 0.055],
        minWidth: 0.22,
        justifyContent: 'center',
      })

      chip.add(new Text({ context, content: label }))
      chipGrid.add(chip)
      chips.push(chip)
    }

    panel.add(title, chipGrid)
    context.update()

    // Bug 2: No auto-sized chip should spuriously break onto 2 lines
    for (const chip of chips) {
      expect(chip.lines?.length).toBe(1)
    }

    // Bug 1: chipGrid wraps into >= 2 rows and both chipGrid & panel fit them
    const singleChipHeight = chips[0].getHeight()

    expect(chipGrid.getHeight()).toBeGreaterThan(singleChipHeight * 2)
    expect(panel.getHeight()).toBeGreaterThan(
      title.getHeight() + chipGrid.getHeight(),
    )

    panel.dispose()
  })
})
