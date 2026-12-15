import { Color, Object3D, Texture } from 'three'
import { describe, expect, it, vi } from 'vitest'
import ThreeMeshUI, {
  Block,
  createUIContext,
  disposeSharedFrameGeometry,
  getSharedFrameGeometry,
  InlineBlock,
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
})
