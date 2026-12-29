import { Color } from 'three'
import {
  AlignContent,
  AlignItems,
  AlignSelf,
  ContentDirection,
  Display,
  FlexWrap,
  GridAutoFlow,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  TextAlign,
  VerticalAlign,
  Whitespace,
} from '../layout/constants'
import {
  BackgroundSize,
  BestFit,
  DEFAULT_BACKGROUND_COLOR_HEX,
  DEFAULT_BACKGROUND_OPACITY,
  DEFAULT_BORDER_COLOR_HEX,
  DEFAULT_BORDER_OPACITY,
  DEFAULT_BORDER_RADIUS,
  DEFAULT_BORDER_WIDTH,
  DEFAULT_BREAK_ON,
  DEFAULT_FONT_COLOR_HEX,
  DEFAULT_FONT_OPACITY,
  DEFAULT_FONT_SIZE,
  DEFAULT_GAP,
  DEFAULT_INTER_LINE,
  DEFAULT_LETTER_SPACING,
  DEFAULT_MARGIN,
  DEFAULT_OFFSET,
  DEFAULT_PADDING,
  DEFAULT_SIDE,
  DirtyFlag,
  FontKerning,
  TextType,
} from './constants'
import type { StyleProperties } from './types'

export interface PropertyDescriptor<K extends keyof StyleProperties> {
  readonly defaultValue: () => StyleProperties[K]
  readonly inheritable: boolean
  readonly dirtyFlags: number
  readonly parseOnText?: boolean
  readonly parseOnBlockBestFit?: boolean
  readonly parseOnInlineBlock?: boolean
  readonly propagateLayoutToRoot?: boolean
  readonly affectsOuterBox?: boolean
}

export type PropertyRegistryMap = {
  [K in keyof StyleProperties]: PropertyDescriptor<K>
}

const DEFAULT_FONT_COLOR = new Color(DEFAULT_FONT_COLOR_HEX)
const DEFAULT_BG_COLOR = new Color(DEFAULT_BACKGROUND_COLOR_HEX)
const DEFAULT_BORDER_COLOR = new Color(DEFAULT_BORDER_COLOR_HEX)

export const PROPERTY_REGISTRY: PropertyRegistryMap = {
  width: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  height: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  minWidth: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  maxWidth: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  minHeight: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  maxHeight: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  padding: {
    defaultValue: () => DEFAULT_PADDING,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
  },
  margin: {
    defaultValue: () => DEFAULT_MARGIN,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  gap: {
    defaultValue: () => DEFAULT_GAP,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  columnGap: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  rowGap: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  display: {
    defaultValue: () => Display.FLEX,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  gridTemplateColumns: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  gridTemplateRows: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  gridAutoColumns: {
    defaultValue: () => 'auto',
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  gridAutoRows: {
    defaultValue: () => 'auto',
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  gridAutoFlow: {
    defaultValue: () => GridAutoFlow.ROW,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  justifyItems: {
    defaultValue: () => JustifyItems.STRETCH,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  alignContent: {
    defaultValue: () => AlignContent.START,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  gridColumn: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  gridRow: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  justifySelf: {
    defaultValue: () => JustifySelf.AUTO,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  content: {
    defaultValue: () => undefined,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnText: true,
    propagateLayoutToRoot: true,
  },
  fontFamily: {
    defaultValue: () => null,
    inheritable: true,
    dirtyFlags: DirtyFlag.None,
  },
  fontTexture: {
    defaultValue: () => null,
    inheritable: true,
    dirtyFlags: DirtyFlag.None,
  },
  fontSize: {
    defaultValue: () => DEFAULT_FONT_SIZE,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnText: true,
    propagateLayoutToRoot: true,
  },
  fontColor: {
    defaultValue: () => DEFAULT_FONT_COLOR,
    inheritable: true,
    dirtyFlags: DirtyFlag.Visual,
  },
  fontOpacity: {
    defaultValue: () => DEFAULT_FONT_OPACITY,
    inheritable: true,
    dirtyFlags: DirtyFlag.Visual,
  },
  fontKerning: {
    defaultValue: () => FontKerning.NORMAL,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnText: true,
    propagateLayoutToRoot: true,
  },
  fontSupersampling: {
    defaultValue: () => true,
    inheritable: true,
    dirtyFlags: DirtyFlag.Visual,
  },
  letterSpacing: {
    defaultValue: () => DEFAULT_LETTER_SPACING,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
  },
  interLine: {
    defaultValue: () => DEFAULT_INTER_LINE,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
  },
  breakOn: {
    defaultValue: () => DEFAULT_BREAK_ON,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnText: true,
    propagateLayoutToRoot: true,
  },
  whiteSpace: {
    defaultValue: () => Whitespace.PRE_LINE,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnText: true,
    propagateLayoutToRoot: true,
  },
  textAlign: {
    defaultValue: () => TextAlign.CENTER,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  textType: {
    defaultValue: () => TextType.MSDF,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  justifyContent: {
    defaultValue: () => JustifyContent.START,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  alignItems: {
    defaultValue: () => AlignItems.CENTER,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  alignSelf: {
    defaultValue: () => AlignSelf.AUTO,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  contentDirection: {
    defaultValue: () => ContentDirection.COLUMN,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  flexWrap: {
    defaultValue: () => FlexWrap.NOWRAP,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
  },
  flexGrow: {
    defaultValue: () => 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  flexShrink: {
    defaultValue: () => 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  verticalAlign: {
    defaultValue: () => VerticalAlign.TOP,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true,
  },
  backgroundColor: {
    defaultValue: () => DEFAULT_BG_COLOR,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual,
  },
  backgroundOpacity: {
    defaultValue: () => DEFAULT_BACKGROUND_OPACITY,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual,
  },
  backgroundTexture: {
    defaultValue: () => null,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual,
  },
  backgroundSize: {
    defaultValue: () => BackgroundSize.COVER,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual,
  },
  backgroundGradient: {
    defaultValue: () => null,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual,
  },
  side: {
    defaultValue: () => DEFAULT_SIDE,
    inheritable: true,
    dirtyFlags: DirtyFlag.Visual,
  },
  borderRadius: {
    defaultValue: () => DEFAULT_BORDER_RADIUS,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual,
  },
  borderWidth: {
    defaultValue: () => DEFAULT_BORDER_WIDTH,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual,
  },
  borderColor: {
    defaultValue: () => DEFAULT_BORDER_COLOR,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual,
  },
  borderOpacity: {
    defaultValue: () => DEFAULT_BORDER_OPACITY,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual,
  },
  hiddenOverflow: {
    defaultValue: () => false,
    inheritable: false,
    dirtyFlags: DirtyFlag.None,
  },
  bestFit: {
    defaultValue: () => BestFit.NONE,
    inheritable: false,
    dirtyFlags: DirtyFlag.None,
    parseOnBlockBestFit: true,
  },
  offset: {
    defaultValue: () => DEFAULT_OFFSET,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual,
  },
}

export function isKnownStyleProperty(
  key: string,
): key is keyof StyleProperties {
  return Object.prototype.hasOwnProperty.call(PROPERTY_REGISTRY, key)
}
