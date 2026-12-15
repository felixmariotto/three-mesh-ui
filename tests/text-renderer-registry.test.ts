import { BoxGeometry, Mesh, Texture } from 'three'
import { describe, expect, it, vi } from 'vitest'
import {
  Block,
  createUIContext,
  Text,
  type FontJson,
  type TextRenderer,
} from 'three-mesh-ui'
import robotoJson from '../examples/assets/Roboto-msdf.json'

describe('TextRendererRegistry extensibility and ClippingController pooling', () => {
  it('allows registering a custom TextRenderer without modifying Text', () => {
    const context = createUIContext()
    const buildMeshSpy = vi.fn(({ material }) => {
      return new Mesh(new BoxGeometry(0.1, 0.1, 0.1), material)
    })
    const customRenderer: TextRenderer = {
      type: 'CUSTOM_TEST',
      measureGlyph: () => ({
        width: 0.1,
        height: 0.1,
        anchor: 0,
        xadvance: 0.1,
        xoffset: 0,
      }),
      getKerning: () => 0,
      buildMesh: buildMeshSpy,
    }

    context.textRenderers.register(customRenderer)
    context.fonts.addFont({
      name: 'CustomFont',
      json: robotoJson as unknown as FontJson,
      texture: new Texture(),
    })

    const panel = new Block({
      context,
      width: 1,
      height: 0.5,
      fontFamily: 'CustomFont',
      textType: 'CUSTOM_TEST',
    })
    const text = new Text({
      context,
      content: 'Hi',
    })

    panel.add(text)
    context.update()

    expect(buildMeshSpy).toHaveBeenCalledTimes(1)
    expect(text.textContent).toBeInstanceOf(Mesh)
  })

  it('reuses preallocated Plane instances across clipping updates', () => {
    const context = createUIContext()
    const parent = new Block({
      context,
      width: 1,
      height: 1,
      hiddenOverflow: true,
    })
    const child = new Block({
      context,
      width: 0.5,
      height: 0.5,
    })

    parent.add(child)
    context.update()

    const firstPlanes = child.getLocalClippingPlanes()
    const secondPlanes = child.getLocalClippingPlanes()

    expect(firstPlanes.length).toBe(4)
    expect(secondPlanes[0]).toBe(firstPlanes[0])
    expect(secondPlanes[3]).toBe(firstPlanes[3])
  })
})
