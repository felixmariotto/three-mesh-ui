import { Mesh, Texture } from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import ThreeMeshUI, {
  Block,
  FontLibrary,
  Keyboard,
  Text,
  type FontJson,
} from 'three-mesh-ui'
import robotoJson from '../examples/assets/Roboto-msdf.json'

const TEST_FONT_NAME = 'RobotoVitest'
let sharedFontTexture: Texture

beforeAll(() => {
  const canvas = document.createElement('canvas')

  canvas.width = 512
  canvas.height = 512
  sharedFontTexture = new Texture(canvas)
  FontLibrary.addFont(
    TEST_FONT_NAME,
    structuredClone(robotoJson) as unknown as FontJson,
    sharedFontTexture,
  )
})

describe('MSDF text geometry and Keyboard integration on Three.js 0.187+', () => {
  it('merges glyph geometries for Text using preloaded MSDF font', () => {
    const panel = new Block({
      width: 1.5,
      height: 0.5,
      fontFamily: TEST_FONT_NAME,
      fontTexture: sharedFontTexture,
    })
    const textNode = new Text({
      content: 'Hello Vite',
      fontSize: 0.08,
    })

    panel.add(textNode)
    ThreeMeshUI.update()

    const glyphMeshes = textNode.children.filter(
      (child): child is Mesh => child instanceof Mesh,
    )

    expect(glyphMeshes.length).toBeGreaterThan(0)

    const positionAttr = glyphMeshes[0].geometry.getAttribute('position')
    const uvAttr = glyphMeshes[0].geometry.getAttribute('uv')
    const normalAttr = glyphMeshes[0].geometry.getAttribute('normal')

    expect(positionAttr).toBeDefined()
    expect(uvAttr).toBeDefined()
    expect(normalAttr).toBeUndefined()
    // 'Hello Vite' has 9 visible glyphs (space omitted)
    expect(positionAttr.count).toBe(36)
    expect(glyphMeshes[0].geometry.drawRange.count).toBe(54)
    expect(glyphMeshes[0].geometry.boundingBox?.isEmpty()).toBe(false)
  })

  it('reuses Text Mesh and BufferAttributes in-place and grows capacity cleanly', () => {
    const panel = new Block({
      width: 2,
      height: 0.6,
      fontFamily: TEST_FONT_NAME,
      fontTexture: sharedFontTexture,
    })
    const textNode = new Text({
      content: 'Hello World',
      fontSize: 0.08,
    })

    panel.add(textNode)
    ThreeMeshUI.update()

    const initialMesh = textNode.textContent
    const initialGeometry = initialMesh?.geometry
    const initialPosArray = initialGeometry?.getAttribute('position').array
    const initialMaxX = initialGeometry?.boundingBox?.max.x ?? 0

    expect(initialMesh).toBeInstanceOf(Mesh)
    // 'Hello World' => 10 visible glyphs => 60 indices
    expect(initialGeometry?.drawRange.count).toBe(60)

    // Shrink within capacity: keep Mesh, BufferGeometry, and Float32Array
    textNode.set({ content: 'Hi' })
    ThreeMeshUI.update()

    expect(textNode.textContent).toBe(initialMesh)
    expect(textNode.textContent?.geometry).toBe(initialGeometry)
    expect(textNode.textContent?.geometry.getAttribute('position').array).toBe(
      initialPosArray,
    )
    expect(initialGeometry?.drawRange.count).toBe(12)
    expect(initialGeometry?.boundingBox?.max.x ?? 0).toBeLessThan(initialMaxX)

    // Empty text: drawRange becomes 0 without tearing down the Mesh
    textNode.set({ content: '' })
    ThreeMeshUI.update()

    expect(textNode.textContent).toBe(initialMesh)
    expect(initialGeometry?.drawRange.count).toBe(0)
    expect(initialGeometry?.boundingBox?.isEmpty()).toBe(true)

    // Grow beyond capacity: keep Mesh & BufferGeometry, allocate larger array
    textNode.set({ content: 'This string is much longer than Hello World' })
    ThreeMeshUI.update()

    expect(textNode.textContent).toBe(initialMesh)
    expect(textNode.textContent?.geometry).toBe(initialGeometry)
    expect(initialGeometry?.drawRange.count).toBe(36 * 6)
    expect(
      textNode.textContent?.geometry.getAttribute('position').array,
    ).not.toBe(initialPosArray)

    panel.dispose()
  })

  it('builds a multi-panel Keyboard and switches active panels', () => {
    const keyboard = new Keyboard({
      language: 'eng',
      fontFamily: TEST_FONT_NAME,
      fontTexture: sharedFontTexture,
    })

    ThreeMeshUI.update()

    expect(keyboard.panels.length).toBeGreaterThan(1)
    expect(keyboard.keys.length).toBeGreaterThan(20)
    expect(keyboard.currentPanel).toBe(0)
    expect(keyboard.children).toContain(keyboard.panels[0])
    expect(keyboard.children).not.toContain(keyboard.panels[1])

    keyboard.setNextPanel()

    expect(keyboard.currentPanel).toBe(1)
    expect(keyboard.children).not.toContain(keyboard.panels[0])
    expect(keyboard.children).toContain(keyboard.panels[1])
  })
})
