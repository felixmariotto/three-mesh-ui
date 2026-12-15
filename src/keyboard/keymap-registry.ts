import {
  DEFAULT_KEYBOARD_LANGUAGE,
  DUAL_CHARSET_COUNT,
  SINGLE_CHARSET_COUNT,
} from './constants'
import {
  DE_KEYMAP,
  EL_KEYMAP,
  ENG_KEYMAP,
  ES_KEYMAP,
  FR_KEYMAP,
  NORD_KEYMAP,
  RU_KEYMAP,
} from './keymaps/index'
import type { KeymapDefinition, KeymapEntry } from './types'

export interface RegisterKeymapParams {
  readonly language: string
  readonly layout: KeymapDefinition
  readonly charsetCount?: number
}

export class KeymapRegistry {
  private readonly entries = new Map<string, KeymapEntry>()

  constructor() {
    this.register({ language: 'eng', layout: ENG_KEYMAP })
    this.register({ language: 'fr', layout: FR_KEYMAP })
    this.register({ language: 'de', layout: DE_KEYMAP })
    this.register({ language: 'es', layout: ES_KEYMAP })
    this.register({ language: 'nord', layout: NORD_KEYMAP })
    this.register({
      language: 'ru',
      layout: RU_KEYMAP,
      charsetCount: DUAL_CHARSET_COUNT,
    })
    this.register({
      language: 'el',
      layout: EL_KEYMAP,
      charsetCount: DUAL_CHARSET_COUNT,
    })
  }

  register(params: RegisterKeymapParams): void {
    const { language, layout, charsetCount = SINGLE_CHARSET_COUNT } = params
    const normalized = language.toLowerCase()

    this.entries.set(normalized, { layout, charsetCount })
  }

  resolve(language?: string): KeymapEntry {
    const fallback = this.entries.get(DEFAULT_KEYBOARD_LANGUAGE)!

    if (!language) {
      return fallback
    }

    const normalized = language.toLowerCase()
    const exact = this.entries.get(normalized)

    if (exact) {
      return exact
    }

    const baseLang = normalized.split('-')[0]

    return this.entries.get(baseLang) ?? fallback
  }

  has(language: string): boolean {
    return this.entries.has(language.toLowerCase())
  }
}

let defaultKeymapRegistry: KeymapRegistry | null = null

export function getDefaultKeymapRegistry(): KeymapRegistry {
  if (!defaultKeymapRegistry) {
    defaultKeymapRegistry = new KeymapRegistry()
  }

  return defaultKeymapRegistry
}
