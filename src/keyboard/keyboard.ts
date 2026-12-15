import { TextureLoader } from 'three'
import { Block } from '../components/block'
import { InlineBlock } from '../components/inline-block'
import { Text } from '../components/text'
import { UINode } from '../components/ui-node'
import { BackgroundSize, DirtyFlag } from '../core/constants'
import { ContentDirection, JustifyContent } from '../layout/constants'
import {
  DEFAULT_KEY_FALLBACK_CHAR,
  DEFAULT_KEYBOARD_HEIGHT,
  DEFAULT_KEYBOARD_ICON_SCALE,
  DEFAULT_KEYBOARD_MARGIN,
  DEFAULT_KEYBOARD_PADDING,
  DEFAULT_KEYBOARD_WIDTH,
  KEY_OBJECT_TYPE,
  KeyboardIconName,
} from './constants'
import {
  getDefaultKeymapRegistry,
  type KeymapRegistry,
} from './keymap-registry'
import type {
  KeyboardKeyBlock,
  KeyboardOptions,
  KeyboardPanelBlock,
  KeyItemDefinition,
  KeymapPanel,
  KeymapRow,
} from './types'

const textureLoader = new TextureLoader()

interface ResolvedKeyboardConfig {
  readonly width: number
  readonly height: number
  readonly margin: number
  readonly padding: number
  readonly options: KeyboardOptions
}

export class Keyboard extends UINode {
  override readonly isBoxComponent = true

  currentPanel = 0
  isLowerCase = true
  charsetCount: number
  keys: KeyboardKeyBlock[] = []
  panels: KeyboardPanelBlock[] = []

  constructor(
    options: KeyboardOptions = {},
    registry: KeymapRegistry = getDefaultKeymapRegistry(),
  ) {
    const config: ResolvedKeyboardConfig = {
      width: options.width ?? DEFAULT_KEYBOARD_WIDTH,
      height: options.height ?? DEFAULT_KEYBOARD_HEIGHT,
      margin:
        typeof options.margin === 'number'
          ? options.margin
          : DEFAULT_KEYBOARD_MARGIN,
      padding:
        typeof options.padding === 'number'
          ? options.padding
          : DEFAULT_KEYBOARD_PADDING,
      options,
    }

    super(options)

    const browserLang =
      typeof navigator !== 'undefined' ? navigator.language : undefined
    const keymapEntry = registry.resolve(options.language ?? browserLang)

    this.charsetCount = keymapEntry.charsetCount
    this.panels = keymapEntry.layout.map((panel) =>
      this.buildPanel(panel, config),
    )

    if (this.panels.length > 0) {
      this.add(this.panels[0])
    }

    this.set({
      ...options,
      width: config.width,
      height: config.height,
      margin: config.margin,
      padding: config.padding,
    })
  }

  setNextPanel(): void {
    for (const panel of this.panels) {
      this.remove(panel)
    }

    this.currentPanel = (this.currentPanel + 1) % this.panels.length
    this.add(this.panels[this.currentPanel])
    this.requestUpdate(DirtyFlag.All)
  }

  setNextCharset(): void {
    const activePanel = this.panels[this.currentPanel]

    activePanel.charset = (activePanel.charset + 1) % this.charsetCount

    for (const key of this.keys) {
      const isInCurrentPanel = activePanel.getObjectById(key.id)

      if (!isInCurrentPanel) {
        continue
      }

      this.refreshKeyLabel(key)
    }
  }

  toggleCase(): void {
    this.isLowerCase = !this.isLowerCase

    for (const key of this.keys) {
      this.refreshKeyLabel(key)
    }
  }

  parseParams(): void {}

  updateLayout(): void {}

  updateInner(): void {}

  private buildPanel(
    panel: KeymapPanel,
    config: ResolvedKeyboardConfig,
  ): KeyboardPanelBlock {
    const lineHeight = config.height / panel.length - config.margin * 2
    const panelBlock = new Block({
      context: this.context,
      width: config.width + config.padding * 2,
      height: config.height + config.padding * 2,
      offset: 0,
      padding: config.padding,
      fontFamily: config.options.fontFamily,
      fontTexture: config.options.fontTexture,
      backgroundColor: config.options.backgroundColor,
      backgroundOpacity: config.options.backgroundOpacity,
    }) as KeyboardPanelBlock

    panelBlock.charset = 0

    const rowBlocks = panel.map((row) =>
      this.buildRow({ row, lineHeight, panelBlock, config }),
    )

    panelBlock.add(...rowBlocks)

    return panelBlock
  }

  private buildRow(params: {
    readonly row: KeymapRow
    readonly lineHeight: number
    readonly panelBlock: KeyboardPanelBlock
    readonly config: ResolvedKeyboardConfig
  }): Block {
    const { row, lineHeight, panelBlock, config } = params
    const lineBlock = new Block({
      context: this.context,
      width: config.width,
      height: lineHeight,
      margin: config.margin,
      offset: 0.01,
      contentDirection: ContentDirection.ROW,
      justifyContent: JustifyContent.CENTER,
    })

    lineBlock.frame.visible = false

    const rowKeys = row.map((keyItem) =>
      this.buildKey({ keyItem, lineHeight, panelBlock, config }),
    )

    lineBlock.add(...rowKeys)

    return lineBlock
  }

  private buildKey(params: {
    readonly keyItem: KeyItemDefinition
    readonly lineHeight: number
    readonly panelBlock: KeyboardPanelBlock
    readonly config: ResolvedKeyboardConfig
  }): KeyboardKeyBlock {
    const { keyItem, lineHeight, panelBlock, config } = params
    const keyWidth = config.width * keyItem.width - config.margin * 2
    const key = new Block({
      context: this.context,
      width: keyWidth,
      height: lineHeight,
      margin: config.margin,
      justifyContent: JustifyContent.CENTER,
      offset: 0,
    }) as KeyboardKeyBlock
    const charVariant = keyItem.chars[panelBlock.charset] ?? keyItem.chars[0]
    const char =
      charVariant.lowerCase ?? charVariant.icon ?? DEFAULT_KEY_FALLBACK_CHAR
    const iconUrl = this.resolveIconUrl(char, config.options)

    if (iconUrl) {
      textureLoader.load(iconUrl, (texture) => {
        key.add(
          new InlineBlock({
            context: this.context,
            width: keyWidth * DEFAULT_KEYBOARD_ICON_SCALE,
            height: lineHeight * DEFAULT_KEYBOARD_ICON_SCALE,
            backgroundSize: BackgroundSize.CONTAIN,
            backgroundTexture: texture,
          }),
        )
      })
    } else {
      key.add(
        new Text({
          context: this.context,
          content: char,
          offset: 0,
        }),
      )
    }

    key.type = KEY_OBJECT_TYPE
    key.info = { ...keyItem, input: char }
    key.panel = panelBlock
    this.keys.push(key)

    return key
  }

  private resolveIconUrl(
    char: string,
    options: KeyboardOptions,
  ): string | undefined {
    if (char === KeyboardIconName.BACKSPACE) {
      return options.backspaceTexture
    }

    if (char === KeyboardIconName.ENTER) {
      return options.enterTexture
    }

    if (char === KeyboardIconName.SHIFT) {
      return options.shiftTexture
    }

    return undefined
  }

  private refreshKeyLabel(key: KeyboardKeyBlock): void {
    const charVariant = key.info.chars[key.panel.charset] ?? key.info.chars[0]
    const newContent =
      this.isLowerCase || !charVariant.upperCase
        ? (charVariant.lowerCase ?? '')
        : charVariant.upperCase

    if (key.childrenTexts.length === 0) {
      return
    }

    const textComponent = key.childrenTexts[0]

    key.info.input = newContent
    textComponent.set({ content: newContent })
    textComponent.requestUpdate(DirtyFlag.All)
  }
}
