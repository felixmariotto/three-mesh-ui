import { Color, Object3D } from 'three'
import { describe, expect, it, vi } from 'vitest'
import ThreeMeshUI, { Block, InlineBlock, Text } from 'three-mesh-ui'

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
    }
    const disposeSpy = vi.spyOn(frameMesh.geometry, 'dispose')

    expect(button.clear()).toBe(button)
    expect(disposeSpy).toHaveBeenCalledTimes(1)
  })
})
