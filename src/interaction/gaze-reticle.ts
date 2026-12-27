import {
  type Camera,
  CircleGeometry,
  Color,
  type ColorRepresentation,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  type Ray,
  RingGeometry,
  ShaderMaterial,
  Vector3,
} from 'three'
import type { Disposable } from '../core/types'
import type { GazeReticleOptions, InteractionHit } from './types'

const DEFAULT_COLOR = 0xffffff
const DEFAULT_HOVER_COLOR = 0x38bdf8
const DEFAULT_RADIUS = 0.015
const DEFAULT_HOVER_SCALE = 1.25
const DEFAULT_DISTANCE = 2
const DEFAULT_SURFACE_OFFSET = 0.01
const DEFAULT_RENDER_ORDER = 999

const DWELL_VERTEX_SHADER = /* glsl */ `
varying vec2 vLocalPos;

void main() {
  vLocalPos = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const DWELL_FRAGMENT_SHADER = /* glsl */ `
uniform float uProgress;
uniform vec3 uColor;
varying vec2 vLocalPos;

const float TWO_PI = 6.28318530718;

void main() {
  float angle = atan(vLocalPos.x, vLocalPos.y);
  float normalized = mod(angle, TWO_PI) / TWO_PI;

  if (uProgress <= 0.0 || normalized > uProgress) {
    discard;
  }

  gl_FragColor = vec4(uColor, 1.0);
}
`

export class GazeReticle extends Group implements Disposable {
  readonly usesCustomMesh: boolean

  private readonly idleColor = new Color(DEFAULT_COLOR)
  private readonly hoverColor = new Color(DEFAULT_HOVER_COLOR)
  private readonly progressColor = new Color(DEFAULT_HOVER_COLOR)
  private readonly targetPosition = new Vector3()
  private readonly baseScale = new Vector3(1, 1, 1)

  private hasExplicitProgressColor: boolean
  private hoverScale: number
  private distance: number
  private surfaceOffset: number
  private disposed = false

  private customMesh: Object3D | null = null
  private contentGroup: Group | null = null
  private dotGeometry: CircleGeometry | null = null
  private dotMaterial: MeshBasicMaterial | null = null
  private ringGeometry: RingGeometry | null = null
  private ringMaterial: ShaderMaterial | null = null
  private ringMesh: Mesh | null = null

  constructor(options: GazeReticleOptions = {}) {
    super()

    this.idleColor.set(options.color ?? DEFAULT_COLOR)
    this.hoverColor.set(options.hoverColor ?? DEFAULT_HOVER_COLOR)
    this.hasExplicitProgressColor = options.progressColor !== undefined
    this.progressColor.set(
      options.progressColor ?? options.hoverColor ?? DEFAULT_HOVER_COLOR,
    )
    this.hoverScale = options.hoverScale ?? DEFAULT_HOVER_SCALE
    this.distance = options.distance ?? DEFAULT_DISTANCE
    this.surfaceOffset = options.surfaceOffset ?? DEFAULT_SURFACE_OFFSET
    this.visible = options.visible ?? true

    const renderOrder = options.renderOrder ?? DEFAULT_RENDER_ORDER

    if (options.reticleMesh) {
      this.usesCustomMesh = true
      this.customMesh = options.reticleMesh
      this.baseScale.copy(options.reticleMesh.scale)
      this.add(options.reticleMesh)
    } else {
      this.usesCustomMesh = false

      const radius = options.radius ?? DEFAULT_RADIUS
      const contentGroup = new Group()

      const dotGeometry = new CircleGeometry(radius, 24)
      const dotMaterial = new MeshBasicMaterial({
        color: this.idleColor.clone(),
        depthTest: false,
        transparent: true,
      })
      const dotMesh = new Mesh(dotGeometry, dotMaterial)

      dotMesh.renderOrder = renderOrder

      const ringGeometry = new RingGeometry(radius * 1.45, radius * 1.9, 32)
      const ringMaterial = new ShaderMaterial({
        vertexShader: DWELL_VERTEX_SHADER,
        fragmentShader: DWELL_FRAGMENT_SHADER,
        uniforms: {
          uProgress: { value: 0 },
          uColor: { value: this.progressColor.clone() },
        },
        transparent: true,
        depthTest: false,
        side: DoubleSide,
      })
      const ringMesh = new Mesh(ringGeometry, ringMaterial)

      ringMesh.renderOrder = renderOrder
      ringMesh.visible = false

      contentGroup.add(dotMesh)
      contentGroup.add(ringMesh)
      this.add(contentGroup)

      this.contentGroup = contentGroup
      this.dotGeometry = dotGeometry
      this.dotMaterial = dotMaterial
      this.ringGeometry = ringGeometry
      this.ringMaterial = ringMaterial
      this.ringMesh = ringMesh
    }
  }

  setColor(color: ColorRepresentation): this {
    this.idleColor.set(color)

    return this
  }

  setHoverColor(color: ColorRepresentation): this {
    this.hoverColor.set(color)

    if (!this.hasExplicitProgressColor) {
      this.progressColor.set(color)

      if (this.ringMaterial) {
        this.ringMaterial.uniforms.uColor.value.copy(this.progressColor)
      }
    }

    return this
  }

  setProgressColor(color: ColorRepresentation): this {
    this.hasExplicitProgressColor = true
    this.progressColor.set(color)

    if (this.ringMaterial) {
      this.ringMaterial.uniforms.uColor.value.copy(this.progressColor)
    }

    return this
  }

  setHoverScale(scale: number): this {
    this.hoverScale = scale

    return this
  }

  setDistance(distance: number): this {
    this.distance = distance

    return this
  }

  updateVisual(
    ray: Ray,
    camera: Camera,
    hit: InteractionHit | null,
    isHovered: boolean,
    dwellProgress: number,
  ): void {
    if (this.disposed) {
      return
    }

    if (hit) {
      const targetDistance = hit.distance > this.surfaceOffset
        ? hit.distance - this.surfaceOffset
        : Math.max(0.05, hit.distance * 0.5)

      this.targetPosition
        .copy(ray.origin)
        .addScaledVector(ray.direction, targetDistance)
    } else {
      this.targetPosition
        .copy(ray.origin)
        .addScaledVector(ray.direction, this.distance)
    }

    this.position.copy(this.targetPosition)
    camera.getWorldQuaternion(this.quaternion)

    const scaleMultiplier = isHovered ? this.hoverScale : 1

    if (this.customMesh) {
      this.customMesh.scale
        .copy(this.baseScale)
        .multiplyScalar(scaleMultiplier)

      return
    }

    if (this.contentGroup) {
      this.contentGroup.scale.setScalar(scaleMultiplier)
    }

    if (this.dotMaterial) {
      this.dotMaterial.color.copy(isHovered ? this.hoverColor : this.idleColor)
    }

    if (this.ringMesh && this.ringMaterial) {
      const showRing = isHovered && dwellProgress > 0

      this.ringMesh.visible = showRing
      this.ringMaterial.uniforms.uProgress.value = showRing
        ? Math.min(1, Math.max(0, dwellProgress))
        : 0
    }
  }

  dispose(): void {
    if (this.disposed) {
      return
    }

    this.disposed = true

    if (this.customMesh) {
      this.remove(this.customMesh)
      this.customMesh = null
    }

    if (this.dotGeometry) {
      this.dotGeometry.dispose()
      this.dotGeometry = null
    }

    if (this.dotMaterial) {
      this.dotMaterial.dispose()
      this.dotMaterial = null
    }

    if (this.ringGeometry) {
      this.ringGeometry.dispose()
      this.ringGeometry = null
    }

    if (this.ringMaterial) {
      this.ringMaterial.dispose()
      this.ringMaterial = null
    }

    if (this.contentGroup) {
      this.remove(this.contentGroup)
      this.contentGroup = null
    }

    this.ringMesh = null
  }
}
