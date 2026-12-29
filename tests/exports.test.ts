import { describe, expect, it } from 'vitest'
import ThreeMeshUI, {
  AlignContent,
  AlignItems,
  AlignSelf,
  Block,
  ContentDirection,
  Display,
  FlexWrap,
  FontLibrary,
  GridAutoFlow,
  InlineBlock,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  Keyboard,
  Text,
  TextAlign,
  VerticalAlign,
  Whitespace,
  update,
} from 'three-mesh-ui'
import ThreeVRUI, {
  Block as VRBlock,
  Easings as VREasings,
  FontLibrary as VRFontLibrary,
  GazePointer as VRGazePointer,
  GazeReticle as VRGazeReticle,
  InlineBlock as VRInlineBlock,
  InteractionManager as VRInteractionManager,
  Keyboard as VRKeyboard,
  Text as VRText,
  ThreeMeshUI as VRThreeMeshUIAlias,
  ThreeVRUI as NamedThreeVRUI,
  update as vrUpdate,
} from 'three-vr-ui'
import { Keyboard as SubpathVRKeyboard } from 'three-vr-ui/keyboard'

describe('three-vr-ui and three-mesh-ui public exports', () => {
  it('exposes core UI components and update function', () => {
    expect(Block).toBeTypeOf('function')
    expect(Text).toBeTypeOf('function')
    expect(InlineBlock).toBeTypeOf('function')
    expect(Keyboard).toBeTypeOf('function')
    expect(update).toBeTypeOf('function')
    expect(FontLibrary).toBeTypeOf('object')
    expect(FontLibrary.addFont).toBeTypeOf('function')
    expect(FontLibrary.loadFont).toBeTypeOf('function')
  })

  it('matches named exports on the default ThreeVRUI and ThreeMeshUI namespaces', () => {
    expect(ThreeVRUI).toBe(NamedThreeVRUI)
    expect(ThreeVRUI).toBe(VRThreeMeshUIAlias)
    expect(ThreeVRUI).toBe(ThreeMeshUI)
    expect(VRBlock).toBe(Block)
    expect(VRText).toBe(Text)
    expect(VRInlineBlock).toBe(InlineBlock)
    expect(VRKeyboard).toBe(Keyboard)
    expect(SubpathVRKeyboard).toBe(Keyboard)
    expect(VRFontLibrary).toBe(FontLibrary)
    expect(vrUpdate).toBe(update)
    expect(VRInteractionManager).toBeTypeOf('function')
    expect(VRGazePointer).toBeTypeOf('function')
    expect(VRGazeReticle).toBeTypeOf('function')
    expect(ThreeVRUI.GazePointer).toBe(VRGazePointer)
    expect(ThreeVRUI.GazeReticle).toBe(VRGazeReticle)
    expect(ThreeMeshUI.GazePointer).toBe(VRGazePointer)
    expect(ThreeMeshUI.GazeReticle).toBe(VRGazeReticle)
    expect(VREasings.easeOutCubic).toBeTypeOf('function')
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
    expect(ThreeMeshUI.AlignSelf).toBe(AlignSelf)
    expect(ThreeMeshUI.FlexWrap).toBe(FlexWrap)
    expect(ThreeMeshUI.VerticalAlign).toBe(VerticalAlign)
    expect(ThreeMeshUI.ContentDirection).toBe(ContentDirection)
    expect(ThreeMeshUI.Display).toBe(Display)
    expect(ThreeMeshUI.GridAutoFlow).toBe(GridAutoFlow)
    expect(ThreeMeshUI.JustifyItems).toBe(JustifyItems)
    expect(ThreeMeshUI.JustifySelf).toBe(JustifySelf)
    expect(ThreeMeshUI.AlignContent).toBe(AlignContent)
  })

  it('exposes canonical layout constants', () => {
    expect(Display.FLEX).toBe('flex')
    expect(Display.GRID).toBe('grid')
    expect(GridAutoFlow.ROW).toBe('row')
    expect(GridAutoFlow.COLUMN).toBe('column')
    expect(JustifyItems.START).toBe('start')
    expect(JustifyItems.CENTER).toBe('center')
    expect(JustifyItems.END).toBe('end')
    expect(JustifyItems.STRETCH).toBe('stretch')
    expect(JustifySelf.AUTO).toBe('auto')
    expect(JustifySelf.STRETCH).toBe('stretch')
    expect(AlignContent.START).toBe('start')
    expect(AlignContent.SPACE_BETWEEN).toBe('space-between')
    expect(ContentDirection.ROW).toBe('row')
    expect(ContentDirection.COLUMN).toBe('column')
    expect(JustifyContent.START).toBe('start')
    expect(JustifyContent.CENTER).toBe('center')
    expect(JustifyContent.END).toBe('end')
    expect(JustifyContent.SPACE_BETWEEN).toBe('space-between')
    expect(AlignItems.CENTER).toBe('center')
    expect(AlignSelf.AUTO).toBe('auto')
    expect(AlignSelf.STRETCH).toBe('stretch')
    expect(FlexWrap.NOWRAP).toBe('nowrap')
    expect(FlexWrap.WRAP).toBe('wrap')
    expect(FlexWrap.WRAP_REVERSE).toBe('wrap-reverse')
    expect(VerticalAlign.TOP).toBe('top')
    expect(VerticalAlign.MIDDLE).toBe('middle')
    expect(VerticalAlign.BOTTOM).toBe('bottom')
    expect(VerticalAlign.BASELINE).toBe('baseline')
    expect(TextAlign.LEFT).toBe('left')
    expect(Whitespace.PRE_LINE).toBe('pre-line')
  })
})
