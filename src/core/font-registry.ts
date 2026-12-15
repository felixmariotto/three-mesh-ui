import { FileLoader, LinearFilter, Texture, TextureLoader } from 'three'
import type {
  FontAsset,
  FontCharMetrics,
  FontJson,
  FontSubscriber,
} from './types'

export interface FontRecord {
  readonly component: FontSubscriber
  jsonKey?: string
  textureKey?: string
  asset?: FontAsset
}

export interface AddFontParams {
  readonly name: string
  readonly json: FontJson
  readonly texture?: Texture
}

export function createFontAsset(params: AddFontParams): FontAsset {
  const { name, json, texture } = params
  const charsByChar = new Map<string, FontCharMetrics>()

  for (const charEntry of json.chars) {
    charsByChar.set(charEntry.char, charEntry)
  }

  const kernings = new Map<string, number>()

  if (json.kernings) {
    for (const entry of json.kernings) {
      if (entry.amount === 0) {
        continue
      }

      const pair = String.fromCharCode(entry.first, entry.second)

      kernings.set(pair, entry.amount)
    }
  }

  return {
    name,
    json,
    charsByChar,
    kernings,
    texture,
  }
}

function configureFontTexture(texture: Texture): Texture {
  texture.generateMipmaps = false
  texture.minFilter = LinearFilter
  texture.magFilter = LinearFilter

  return texture
}

export class FontRegistry {
  private readonly fileLoader = new FileLoader()
  private readonly textureLoader = new TextureLoader()
  private readonly fonts = new Map<string, FontAsset>()
  private readonly textures = new Map<string, Texture>()
  private readonly requestedFonts = new Set<string>()
  private readonly requestedTextures = new Set<string>()
  private readonly records = new Map<number, FontRecord>()

  addFont(params: AddFontParams): FontAsset {
    const { name, json, texture } = params
    const configuredTexture = texture
      ? configureFontTexture(texture)
      : undefined
    const asset = createFontAsset({
      name,
      json,
      texture: configuredTexture,
    })

    this.requestedFonts.add(name)
    this.fonts.set(name, asset)

    if (configuredTexture) {
      this.requestedTextures.add(name)
      this.textures.set(name, configuredTexture)
    }

    return asset
  }

  setFontFamily(
    subscriber: FontSubscriber,
    fontFamily: string | FontJson | FontAsset,
  ): void {
    if (typeof fontFamily === 'string') {
      this.loadFontJson(subscriber, fontFamily)

      return
    }

    const asset = 'charsByChar' in fontFamily
      ? fontFamily
      : createFontAsset({ name: 'inline', json: fontFamily })
    const record = this.ensureRecord(subscriber)

    record.asset = asset
    subscriber.onFontFamilyLoaded(asset)
  }

  setFontTexture(
    subscriber: FontSubscriber,
    textureOrUrl: string | Texture,
  ): void {
    if (typeof textureOrUrl !== 'string') {
      const configured = configureFontTexture(textureOrUrl)

      this.ensureRecord(subscriber)
      subscriber.onFontTextureLoaded(configured)

      return
    }

    const url = textureOrUrl

    if (!this.requestedTextures.has(url)) {
      this.requestedTextures.add(url)

      this.textureLoader.load(url, (loadedTexture) => {
        const configured = configureFontTexture(loadedTexture)

        this.textures.set(url, configured)

        for (const record of this.records.values()) {
          if (record.textureKey === url) {
            record.component.onFontTextureLoaded(configured)
          }
        }
      })
    }

    const record = this.ensureRecord(subscriber)

    record.textureKey = url

    const existingTexture = this.textures.get(url)

    if (existingTexture) {
      subscriber.onFontTextureLoaded(existingTexture)
    }
  }

  getFontOf(subscriber: FontSubscriber): FontRecord | undefined {
    const direct = this.records.get(subscriber.id)

    if (direct) {
      return direct
    }

    if (subscriber.parentUI) {
      return this.getFontOf(subscriber.parentUI)
    }

    return undefined
  }

  unregister(componentId: number): void {
    this.records.delete(componentId)
  }

  get recordCount(): number {
    return this.records.size
  }

  private ensureRecord(subscriber: FontSubscriber): FontRecord {
    const existing = this.records.get(subscriber.id)

    if (existing) {
      return existing
    }

    const created: FontRecord = { component: subscriber }

    this.records.set(subscriber.id, created)

    return created
  }

  private loadFontJson(subscriber: FontSubscriber, url: string): void {
    if (!this.requestedFonts.has(url)) {
      this.requestedFonts.add(url)

      this.fileLoader.load(url, (response) => {
        const parsed = JSON.parse(String(response)) as FontJson
        const asset = createFontAsset({ name: url, json: parsed })

        this.fonts.set(url, asset)

        for (const record of this.records.values()) {
          if (record.jsonKey === url) {
            record.asset = asset
            record.component.onFontFamilyLoaded(asset)
          }
        }
      })
    }

    const record = this.ensureRecord(subscriber)

    record.jsonKey = url

    const existing = this.fonts.get(url)

    if (existing) {
      record.asset = existing
      subscriber.onFontFamilyLoaded(existing)
    }
  }
}
