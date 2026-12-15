import type { Color, Object3D, Texture } from 'three'

export type BorderRadiusTuple = [
  topLeft: number,
  topRight: number,
  bottomRight: number,
  bottomLeft: number,
]

export type ContentDirectionValue =
  | 'row'
  | 'row-reverse'
  | 'column'
  | 'column-reverse'

export type JustifyContentValue =
  | 'start'
  | 'center'
  | 'end'
  | 'space-between'
  | 'space-around'
  | 'space-evenly'

export type AlignItemsValue =
  | 'start'
  | 'center'
  | 'end'
  | 'stretch'

export type TextAlignValue =
  | 'left'
  | 'center'
  | 'right'
  | 'justify-left'
  | 'justify-center'
  | 'justify-right'
  | 'justify'

export type WhitespaceValue =
  | 'normal'
  | 'pre-line'
  | 'pre-wrap'
  | 'pre'
  | 'nowrap'

export interface MeshUIBaseOptions {
  padding?: number
  margin?: number
  fontFamily?: string | Record<string, unknown>
  fontTexture?: string | Texture
  fontSize?: number
  fontColor?: Color
  fontOpacity?: number
  fontKerning?: 'normal' | 'none'
  fontSupersampling?: boolean
  letterSpacing?: number
  interLine?: number
  breakOn?: string
  whiteSpace?: WhitespaceValue
  textAlign?: TextAlignValue
  justifyContent?: JustifyContentValue
  alignItems?: AlignItemsValue
  contentDirection?: ContentDirectionValue
  backgroundColor?: Color
  backgroundOpacity?: number
  backgroundTexture?: Texture
  backgroundSize?: 'stretch' | 'contain' | 'cover'
  borderRadius?: number | BorderRadiusTuple
  borderWidth?: number
  borderColor?: Color
  borderOpacity?: number
  hiddenOverflow?: boolean
  bestFit?: 'none' | 'shrink' | 'grow' | 'auto'
  offset?: number
  [property: string]: unknown
}

export interface BlockOptions extends MeshUIBaseOptions {
  width?: number
  height?: number
}

export interface TextOptions extends MeshUIBaseOptions {
  content?: string
}

export interface InlineBlockOptions extends MeshUIBaseOptions {
  width?: number
  height?: number
}

export interface KeyboardOptions extends MeshUIBaseOptions {
  language?: string
  charsetCount?: number
  width?: number
  height?: number
  panelColor?: Color
  keyColor?: Color
  backspaceTexture?: string
  shiftTexture?: string
  enterTexture?: string
}

export interface ComponentStateOptions {
  state: string
  attributes?: MeshUIBaseOptions
  onSet?: () => void
}

export declare class MeshUIComponent extends Object3D {
  onAfterUpdate: () => void
  set(options: MeshUIBaseOptions): void
  setupState(options: ComponentStateOptions): void
  setState(state: string): void
  clear(): this
  getWidth(): number
  getHeight(): number
}

export declare class Block extends MeshUIComponent {
  frame: Object3D
  lines?: { width: number, height: number, x?: number, y?: number }
  constructor(options?: BlockOptions)
}

export declare class Text extends MeshUIComponent {
  content: string
  constructor(options?: TextOptions)
}

export declare class InlineBlock extends MeshUIComponent {
  frame: Object3D
  constructor(options?: InlineBlockOptions)
}

export declare class Keyboard extends Block {
  keys: Block[]
  panels: Block[]
  currentPanel: number
  constructor(options?: KeyboardOptions)
  setNextPanel(): void
  setNextCharset(): void
}

export declare namespace FontLibrary {
  export function setFontFamily(
    component: MeshUIComponent,
    fontFamily: string | Record<string, unknown>,
  ): void
  export function setFontTexture(
    component: MeshUIComponent,
    url: string,
  ): void
  export function getFontOf(
    component: MeshUIComponent,
  ): Record<string, unknown> | undefined
  export function addFont(
    name: string,
    json: Record<string, unknown>,
    texture: Texture,
  ): void
  export function prepare(
    ...fonts: Array<Record<string, unknown>>
  ): Promise<void>
}

export declare namespace TextAlign {
  export const LEFT: 'left'
  export const RIGHT: 'right'
  export const CENTER: 'center'
  export const JUSTIFY: 'justify'
  export const JUSTIFY_LEFT: 'justify-left'
  export const JUSTIFY_RIGHT: 'justify-right'
  export const JUSTIFY_CENTER: 'justify-center'
}

export declare namespace Whitespace {
  export const NORMAL: 'normal'
  export const PRE_LINE: 'pre-line'
  export const PRE_WRAP: 'pre-wrap'
  export const PRE: 'pre'
  export const NOWRAP: 'nowrap'
}

export declare namespace JustifyContent {
  export const START: 'start'
  export const CENTER: 'center'
  export const END: 'end'
  export const SPACE_BETWEEN: 'space-between'
  export const SPACE_AROUND: 'space-around'
  export const SPACE_EVENLY: 'space-evenly'
}

export declare namespace AlignItems {
  export const START: 'start'
  export const CENTER: 'center'
  export const END: 'end'
  export const STRETCH: 'stretch'
}

export declare namespace ContentDirection {
  export const ROW: 'row'
  export const ROW_REVERSE: 'row-reverse'
  export const COLUMN: 'column'
  export const COLUMN_REVERSE: 'column-reverse'
}

export declare function update(): void

export interface ThreeMeshUINamespace {
  Block: typeof Block
  Text: typeof Text
  InlineBlock: typeof InlineBlock
  Keyboard: typeof Keyboard
  FontLibrary: typeof FontLibrary
  update: typeof update
  TextAlign: typeof TextAlign
  Whitespace: typeof Whitespace
  JustifyContent: typeof JustifyContent
  AlignItems: typeof AlignItems
  ContentDirection: typeof ContentDirection
}

declare const ThreeMeshUI: ThreeMeshUINamespace

export default ThreeMeshUI
