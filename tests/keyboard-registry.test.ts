import { Texture } from 'three'
import { describe, expect, it } from 'vitest'
import { createUIContext, type FontJson } from 'three-mesh-ui'
import {
  Keyboard,
  KeymapRegistry,
  type KeymapDefinition,
} from 'three-mesh-ui/keyboard'
import robotoJson from '../examples/assets/Roboto-msdf.json'

describe('Modular Keyboard subpath and KeymapRegistry', () => {
  it('normalizes regional locales and supports registering custom languages', () => {
    const registry = new KeymapRegistry()
    const esDefault = registry.resolve('es')
    const esArgentina = registry.resolve('es-AR')
    const ruEntry = registry.resolve('ru')

    expect(esArgentina.layout).toBe(esDefault.layout)
    expect(ruEntry.charsetCount).toBe(2)

    const customLayout: KeymapDefinition = [
      [
        [
          { width: 0.5, chars: [{ lowerCase: 'a', upperCase: 'A' }] },
          { width: 0.5, chars: [{ lowerCase: 'b', upperCase: 'B' }] },
        ],
      ],
    ]

    registry.register({ language: 'custom', layout: customLayout })
    expect(registry.has('custom')).toBe(true)

    const context = createUIContext()
    const fontTexture = new Texture()

    context.fonts.addFont({
      name: 'KbFont',
      json: robotoJson as unknown as FontJson,
      texture: fontTexture,
    })

    const kb = new Keyboard(
      {
        context,
        language: 'custom',
        fontFamily: 'KbFont',
        fontTexture,
      },
      registry,
    )

    context.update()
    expect(kb.keys.length).toBe(2)
    expect(kb.keys[0].info.input).toBe('a')

    kb.toggleCase()
    expect(kb.keys[0].info.input).toBe('A')
  })
})
