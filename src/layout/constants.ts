export const ContentDirection = {
  ROW: 'row',
  ROW_REVERSE: 'row-reverse',
  COLUMN: 'column',
  COLUMN_REVERSE: 'column-reverse',
} as const

export type ContentDirectionValue =
  (typeof ContentDirection)[keyof typeof ContentDirection]

export const JustifyContent = {
  START: 'start',
  CENTER: 'center',
  END: 'end',
  SPACE_AROUND: 'space-around',
  SPACE_BETWEEN: 'space-between',
  SPACE_EVENLY: 'space-evenly',
} as const

export type JustifyContentValue =
  (typeof JustifyContent)[keyof typeof JustifyContent]

export const AlignItems = {
  START: 'start',
  CENTER: 'center',
  END: 'end',
  STRETCH: 'stretch',
} as const

export type AlignItemsValue = (typeof AlignItems)[keyof typeof AlignItems]

export const TextAlign = {
  LEFT: 'left',
  RIGHT: 'right',
  CENTER: 'center',
  JUSTIFY: 'justify',
  JUSTIFY_LEFT: 'justify-left',
  JUSTIFY_RIGHT: 'justify-right',
  JUSTIFY_CENTER: 'justify-center',
} as const

export type TextAlignValue = (typeof TextAlign)[keyof typeof TextAlign]

export const Whitespace = {
  NORMAL: 'normal',
  PRE_LINE: 'pre-line',
  PRE_WRAP: 'pre-wrap',
  PRE: 'pre',
  NOWRAP: 'nowrap',
} as const

export type WhitespaceValue = (typeof Whitespace)[keyof typeof Whitespace]

export const LineBreakKind = {
  POSSIBLE: 'possible',
  MANDATORY: 'mandatory',
} as const

export type LineBreakKindValue =
  (typeof LineBreakKind)[keyof typeof LineBreakKind] | null

export const WHITE_CHARS: Readonly<Record<string, number>> = {
  ' ': 0.5,
  '\n': 0,
  '\t': 2,
}

export const BEST_FIT_HEIGHT_TOLERANCE = 0.075
export const BEST_FIT_MAX_ITERATIONS = 10
export const BEST_FIT_EPSILON = 5e-10
export const BEST_FIT_INITIAL_MULTIPLIER = 1
export const BEST_FIT_MAX_INITIAL_MULTIPLIER = 2
export const BEST_FIT_MIN_SHRINK_MULTIPLIER = 0
