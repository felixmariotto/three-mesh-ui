import {
  Color,
  type IUniform,
  NoColorSpace,
  type Plane,
  ShaderMaterial,
  type Texture,
  Vector2,
} from 'three'
import {
  BACKGROUND_MAPPING_INDEX,
  DEFAULT_BACKGROUND_OPAQUE_OPACITY,
  DEFAULT_BACKGROUND_WHITE_HEX,
  DEFAULT_FONT_PX_RANGE,
} from '../core/constants'
import type { StyleStore } from '../core/style-store'
import type { Disposable, FontAsset } from '../core/types'
import {
  getDefaultTexture,
  type TaggedDefaultTexture,
} from './default-texture'
import {
  BACKGROUND_FRAGMENT_SHADER,
  BACKGROUND_VERTEX_SHADER,
} from './shaders/background.shaders'
import {
  MSDF_TEXT_FRAGMENT_SHADER,
  MSDF_TEXT_VERTEX_SHADER,
} from './shaders/msdf-text.shaders'

const DEFAULT_WHITE_COLOR = new Color(DEFAULT_BACKGROUND_WHITE_HEX)

interface TextureImageLike {
  readonly width?: number
  readonly height?: number
}

export class MaterialController implements Disposable {
  private readonly styles: StyleStore
  private backgroundMaterial: ShaderMaterial | null = null
  private textMaterial: ShaderMaterial | null = null
  private readonly backgroundUniforms: Record<string, IUniform>
  private readonly textUniforms: Record<string, IUniform>

  constructor(styles: StyleStore) {
    this.styles = styles

    const defaultTexture = getDefaultTexture()

    this.textUniforms = {
      u_texture: { value: defaultTexture },
      u_color: { value: styles.get('fontColor') },
      u_opacity: { value: styles.get('fontOpacity') },
      u_pxRange: { value: DEFAULT_FONT_PX_RANGE },
      u_useRGSS: { value: styles.get('fontSupersampling') },
    }

    const radius = styles.get('borderRadius')
    const initialRadius = Array.isArray(radius) ? radius[0] : radius

    this.backgroundUniforms = {
      u_texture: { value: defaultTexture },
      u_color: { value: styles.get('backgroundColor') },
      u_opacity: { value: styles.get('backgroundOpacity') },
      u_backgroundMapping: {
        value: BACKGROUND_MAPPING_INDEX[styles.get('backgroundSize')],
      },
      u_borderWidth: { value: styles.get('borderWidth') },
      u_borderColor: { value: styles.get('borderColor') },
      u_borderRadiusTopLeft: { value: initialRadius },
      u_borderRadiusTopRight: { value: initialRadius },
      u_borderRadiusBottomRight: { value: initialRadius },
      u_borderRadiusBottomLeft: { value: initialRadius },
      u_borderOpacity: { value: styles.get('borderOpacity') },
      u_size: { value: new Vector2(1, 1) },
      u_tSize: { value: new Vector2(1, 1) },
      u_decodeTextureSRGB: { value: false },
    }
  }

  getBackgroundMaterial(): ShaderMaterial {
    if (!this.backgroundMaterial) {
      this.backgroundMaterial = new ShaderMaterial({
        uniforms: this.backgroundUniforms,
        transparent: true,
        clipping: true,
        vertexShader: BACKGROUND_VERTEX_SHADER,
        fragmentShader: BACKGROUND_FRAGMENT_SHADER,
      })
    }

    return this.backgroundMaterial
  }

  getTextMaterial(): ShaderMaterial {
    if (!this.textMaterial) {
      this.textMaterial = new ShaderMaterial({
        uniforms: this.textUniforms,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
        clipping: true,
        vertexShader: MSDF_TEXT_VERTEX_SHADER,
        fragmentShader: MSDF_TEXT_FRAGMENT_SHADER,
      })
    }

    return this.textMaterial
  }

  updateDepthLayer(depth: number): void {
    if (this.backgroundMaterial) {
      const frameLayer = depth * 2
      const hasOffset = frameLayer > 0

      this.backgroundMaterial.polygonOffset = hasOffset
      this.backgroundMaterial.polygonOffsetFactor = hasOffset
        ? -frameLayer * 2
        : 0
      this.backgroundMaterial.polygonOffsetUnits = hasOffset
        ? -frameLayer * 4
        : 0
    }

    if (this.textMaterial) {
      const textLayer = depth * 2 + 1

      this.textMaterial.polygonOffset = true
      this.textMaterial.polygonOffsetFactor = -textLayer * 2
      this.textMaterial.polygonOffsetUnits = -textLayer * 4
    }
  }

  updateBackgroundUniforms(size: Vector2): void {
    const rawTexture = this.styles.get('backgroundTexture')
    const texture: TaggedDefaultTexture = rawTexture ?? getDefaultTexture()
    const image = texture.image as TextureImageLike | undefined
    const imageWidth = image?.width ?? 1
    const imageHeight = image?.height ?? 1

    this.backgroundUniforms.u_texture.value = texture
    this.backgroundUniforms.u_decodeTextureSRGB.value =
      !texture.isDefault && texture.colorSpace === NoColorSpace
    ;(this.backgroundUniforms.u_tSize.value as Vector2).set(
      imageWidth,
      imageHeight,
    )
    ;(this.backgroundUniforms.u_size.value as Vector2).copy(size)

    if (texture.isDefault) {
      this.backgroundUniforms.u_color.value = this.styles.get('backgroundColor')
      this.backgroundUniforms.u_opacity.value =
        this.styles.get('backgroundOpacity')
    } else {
      const localColor = this.styles.getLocal('backgroundColor')
      const localOpacity = this.styles.getLocal('backgroundOpacity')

      this.backgroundUniforms.u_color.value = localColor ?? DEFAULT_WHITE_COLOR
      this.backgroundUniforms.u_opacity.value =
        localOpacity !== undefined
          ? localOpacity
          : DEFAULT_BACKGROUND_OPAQUE_OPACITY
    }

    const mapping = BACKGROUND_MAPPING_INDEX[this.styles.get('backgroundSize')]

    this.backgroundUniforms.u_backgroundMapping.value = mapping
    this.backgroundUniforms.u_borderWidth.value = this.styles.get('borderWidth')
    this.backgroundUniforms.u_borderColor.value = this.styles.get('borderColor')
    this.backgroundUniforms.u_borderOpacity.value =
      this.styles.get('borderOpacity')

    const borderRadius = this.styles.get('borderRadius')

    if (Array.isArray(borderRadius)) {
      this.backgroundUniforms.u_borderRadiusTopLeft.value = borderRadius[0]
      this.backgroundUniforms.u_borderRadiusTopRight.value = borderRadius[1]
      this.backgroundUniforms.u_borderRadiusBottomRight.value = borderRadius[2]
      this.backgroundUniforms.u_borderRadiusBottomLeft.value = borderRadius[3]
    } else {
      this.backgroundUniforms.u_borderRadiusTopLeft.value = borderRadius
      this.backgroundUniforms.u_borderRadiusTopRight.value = borderRadius
      this.backgroundUniforms.u_borderRadiusBottomRight.value = borderRadius
      this.backgroundUniforms.u_borderRadiusBottomLeft.value = borderRadius
    }
  }

  updateTextUniforms(params: {
    readonly fontTexture: Texture | null
    readonly fontAsset: FontAsset | null
  }): void {
    const { fontTexture, fontAsset } = params
    const pxRange =
      fontAsset?.json.distanceField?.distanceRange ?? DEFAULT_FONT_PX_RANGE

    this.textUniforms.u_texture.value = fontTexture ?? getDefaultTexture()
    this.textUniforms.u_color.value = this.styles.get('fontColor')
    this.textUniforms.u_opacity.value = this.styles.get('fontOpacity')
    this.textUniforms.u_pxRange.value = pxRange
    this.textUniforms.u_useRGSS.value = this.styles.get('fontSupersampling')
  }

  setClippingPlanes(planes: Plane[]): void {
    if (this.textMaterial) {
      this.textMaterial.clippingPlanes = planes
    }

    if (this.backgroundMaterial) {
      this.backgroundMaterial.clippingPlanes = planes
    }
  }

  dispose(): void {
    if (this.backgroundMaterial) {
      this.backgroundMaterial.dispose()
      this.backgroundMaterial = null
    }

    if (this.textMaterial) {
      this.textMaterial.dispose()
      this.textMaterial = null
    }
  }
}
