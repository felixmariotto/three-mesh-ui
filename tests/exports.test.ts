import { describe, expect, it } from 'vitest'
import ThreeMeshUI, {
  AlignItems,
  Block,
  ContentDirection,
  FontLibrary,
  InlineBlock,
  JustifyContent,
  Keyboard,
  Text,
  TextAlign,
  Whitespace,
  update,
} from 'three-mesh-ui'

describe('three-mesh-ui public exports', () => {
  it('exposes core UI components and update function', () => {
    expect(Block).toBeTypeOf('function')
    expect(Text).toBeTypeOf('function')
    expect(InlineBlock).toBeTypeOf('function')
    expect(Keyboard).toBeTypeOf('function')
    expect(update).toBeTypeOf('function')
    expect(FontLibrary).toBeTypeOf('object')
    expect(FontLibrary.addFont).toBeTypeOf('function')
  })

  it('matches named exports on the default ThreeMeshUI namespace', () => {
    expect(ThreeMeshUI.Block).toBe(Block)
    expect(ThreeMeshUI.Text).toBe(Text)
    expect(ThreeMeshUI.InlineBlock).toBe(InlineBlock)
    expect(ThreeMeshUI.Keyboard).toBe(Keyboard)
    expect(ThreeMeshUI.FontLibrary).toBe(FontLibrary)
    expect(ThreeMeshUI.update).toBe(update)
    expect(ThreeMeshUI.TextAlign).toBe(TextAlign)
    expect(ThreeMeshUI.Whitespace).toBe(Whitespace)
    expect(ThreeMeshUI.JustifyContent).toBe(JustifyContent)
    expect(ThreeMeshUI.AlignItems).toBe(AlignItems)
    expect(ThreeMeshUI.ContentDirection).toBe(ContentDirection)
  })

  it('exposes canonical layout constants', () => {
    expect(ContentDirection.ROW).toBe('row')
    expect(ContentDirection.COLUMN).toBe('column')
    expect(JustifyContent.START).toBe('start')
    expect(JustifyContent.CENTER).toBe('center')
    expect(JustifyContent.END).toBe('end')
    expect(JustifyContent.SPACE_BETWEEN).toBe('space-between')
    expect(AlignItems.CENTER).toBe('center')
    expect(TextAlign.LEFT).toBe('left')
    expect(Whitespace.PRE_LINE).toBe('pre-line')
  })
})
