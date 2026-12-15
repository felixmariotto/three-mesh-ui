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

    expect(positionAttr).toBeDefined()
    expect(positionAttr.count).toBeGreaterThan(0)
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
