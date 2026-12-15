import { CanvasTexture, DataTexture, RGBAFormat, Texture } from 'three'

export type TaggedDefaultTexture = Texture & { isDefault?: boolean }

const DEFAULT_TEXTURE_SIZE = 1
const DEFAULT_FILL_COLOR = '#ffffff'
const WHITE_PIXEL_RGBA = new Uint8Array([255, 255, 255, 255])

let cachedDefaultTexture: TaggedDefaultTexture | null = null

export function getDefaultTexture(): TaggedDefaultTexture {
  if (cachedDefaultTexture) {
    return cachedDefaultTexture
  }

  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    if (ctx) {
      ctx.canvas.width = DEFAULT_TEXTURE_SIZE
      ctx.canvas.height = DEFAULT_TEXTURE_SIZE
      ctx.fillStyle = DEFAULT_FILL_COLOR
      ctx.fillRect(0, 0, DEFAULT_TEXTURE_SIZE, DEFAULT_TEXTURE_SIZE)

      const texture: TaggedDefaultTexture = new CanvasTexture(ctx.canvas)

      texture.isDefault = true
      cachedDefaultTexture = texture

      return texture
    }
  }

  const fallback: TaggedDefaultTexture = new DataTexture(
    WHITE_PIXEL_RGBA,
    DEFAULT_TEXTURE_SIZE,
    DEFAULT_TEXTURE_SIZE,
    RGBAFormat,
  )

  fallback.needsUpdate = true
  fallback.isDefault = true
  cachedDefaultTexture = fallback

  return fallback
}
