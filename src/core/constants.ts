export const DirtyFlag = {
  None: 0,
  Parse: 1,
  Layout: 2,
  Visual: 4,
  All: 7,
} as const

export type DirtyFlagValue = (typeof DirtyFlag)[keyof typeof DirtyFlag]

export const TextType = {
  MSDF: 'MSDF',
} as const

export const FontKerning = {
  NORMAL: 'normal',
  NONE: 'none',
} as const

export const BestFit = {
  NONE: 'none',
  SHRINK: 'shrink',
  GROW: 'grow',
  AUTO: 'auto',
} as const

export const BackgroundSize = {
  STRETCH: 'stretch',
  CONTAIN: 'contain',
  COVER: 'cover',
} as const

export const BACKGROUND_MAPPING_INDEX = {
  [BackgroundSize.STRETCH]: 0,
  [BackgroundSize.CONTAIN]: 1,
  [BackgroundSize.COVER]: 2,
} as const

export const DEFAULT_FONT_SIZE = 0.05
export const DEFAULT_OFFSET = 0
export const DEFAULT_INTER_LINE = 0.01
export const DEFAULT_LETTER_SPACING = 0
export const DEFAULT_PADDING = 0
export const DEFAULT_MARGIN = 0
export const DEFAULT_GAP = 0
export const DEFAULT_FONT_OPACITY = 1
export const DEFAULT_BACKGROUND_OPACITY = 0.8
export const DEFAULT_BACKGROUND_OPAQUE_OPACITY = 1
export const DEFAULT_BORDER_RADIUS = 0.01
export const DEFAULT_BORDER_WIDTH = 0
export const DEFAULT_BORDER_OPACITY = 1
export const DEFAULT_INLINE_BLOCK_SIZE = 0.3
export const DEFAULT_FONT_PX_RANGE = 4
export const DEFAULT_FONT_COLOR_HEX = 0xffffff
export const DEFAULT_BACKGROUND_COLOR_HEX = 0x000000
export const DEFAULT_BACKGROUND_WHITE_HEX = 0xffffff
export const DEFAULT_BORDER_COLOR_HEX = 0x000000
export const DEFAULT_BREAK_ON = '- ,.:?!\n'
export const DEFAULT_GLYPH_HEIGHT_RATIO = 0.7
export const DEFAULT_GLYPH_WIDTH_DIVISOR = 3
export const FRAME_MESH_NAME = 'MeshUI-Frame'
export const MIN_BEST_FIT_FONT_SIZE = 0.001
export const BEST_FIT_STEP_FACTOR = 0.05
export const BEST_FIT_MAX_ITERATIONS = 100
