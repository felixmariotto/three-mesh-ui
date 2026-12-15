import { BoxGeometry, Mesh, Texture } from 'three'
import { describe, expect, it, vi } from 'vitest'
import {
  Block,
  createUIContext,
  InlineBlock,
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

  it('clips direct Text and InlineBlock children with asymmetric padding', () => {
    const context = createUIContext()
    const parent = new Block({
      context,
      width: 2,
      height: 1,
      padding: [0.1, 0.2, 0.3, 0.4],
      hiddenOverflow: true,
    })
    const directText = new Text({ context, content: 'Clipped' })
    const directInline = new InlineBlock({ context, width: 0.4, height: 0.2 })

    parent.add(directText, directInline)
    context.update()

    const textPlanes = directText.getClippingPlanes()
    const inlinePlanes = directInline.getClippingPlanes()

    expect(textPlanes).toHaveLength(4)
    expect(inlinePlanes).toHaveLength(4)
    // bottom = 0.5 - 0.3 = 0.2, top = 0.5 - 0.1 = 0.4
    // left = 1.0 - 0.4 = 0.6, right = 1.0 - 0.2 = 0.8
    expect(textPlanes[0].constant).toBeCloseTo(0.2)
    expect(textPlanes[1].constant).toBeCloseTo(0.4)
    expect(textPlanes[2].constant).toBeCloseTo(0.6)
    expect(textPlanes[3].constant).toBeCloseTo(0.8)

    parent.dispose()
  })
})
