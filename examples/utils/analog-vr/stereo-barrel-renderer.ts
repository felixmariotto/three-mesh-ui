import * as THREE from 'three'
import {
  ANALOG_VR_DEFAULTS,
  clampEyeSep,
  clampIpdOffset,
  clampK1,
} from './types.ts'

const BARREL_VERTEX_SHADER = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`

const BARREL_FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform float uK1;
  uniform float uOffsetX;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r2 = dot(p, p);
    float f = 1.0 + uK1 * r2;
    vec2 pos = (p * f + 1.0) * 0.5;

    pos.x += uOffsetX;

    if (pos.x < 0.0 || pos.x > 1.0 || pos.y < 0.0 || pos.y > 1.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    } else {
      gl_FragColor = texture2D(uTexture, pos);
    }

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export interface StereoBarrelRendererOptions {
  renderer: THREE.WebGLRenderer
  initialStereo?: boolean
  initialK1?: number
  initialIpdOffset?: number
  initialEyeSep?: number
}

export interface StereoResizeParams {
  width: number
  height: number
  pixelRatio?: number
}

interface RenderEyeParams {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  eyeOffsetX: number
  uvOffsetX: number
  viewportX: number
  viewportWidth: number
  viewportHeight: number
}

export class StereoBarrelRenderer {
  private readonly renderer: THREE.WebGLRenderer
  private readonly renderTarget: THREE.WebGLRenderTarget
  private readonly postScene: THREE.Scene
  private readonly postCamera: THREE.OrthographicCamera
  private readonly postGeometry: THREE.PlaneGeometry
  private readonly postMaterial: THREE.ShaderMaterial
  private readonly eyeCamera: THREE.PerspectiveCamera

  private readonly worldPosition = new THREE.Vector3()
  private readonly worldQuaternion = new THREE.Quaternion()
  private readonly worldScale = new THREE.Vector3()

  private stereoEnabled: boolean
  private k1: number
  private ipdOffset: number
  private eyeSep: number
  private width: number
  private height: number
  private pixelRatio: number

  constructor(options: StereoBarrelRendererOptions) {
    this.renderer = options.renderer
    this.stereoEnabled = options.initialStereo ?? false
    this.k1 = clampK1(options.initialK1 ?? ANALOG_VR_DEFAULTS.k1)
    this.ipdOffset = clampIpdOffset(
      options.initialIpdOffset ?? ANALOG_VR_DEFAULTS.ipdOffset,
    )
    this.eyeSep = clampEyeSep(
      options.initialEyeSep ?? ANALOG_VR_DEFAULTS.eyeSep,
    )

    this.width = Math.max(1, window.innerWidth)
    this.height = Math.max(1, window.innerHeight)
    this.pixelRatio = window.devicePixelRatio || 1

    const halfPhysicalWidth = Math.max(
      1,
      Math.floor((this.width / 2) * this.pixelRatio),
    )
    const physicalHeight = Math.max(
      1,
      Math.floor(this.height * this.pixelRatio),
    )

    this.renderTarget = new THREE.WebGLRenderTarget(
      halfPhysicalWidth,
      physicalHeight,
    )
    this.renderTarget.samples = 2

    this.eyeCamera = new THREE.PerspectiveCamera()

    this.postScene = new THREE.Scene()
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.postGeometry = new THREE.PlaneGeometry(2, 2)
    this.postMaterial = new THREE.ShaderMaterial({
      vertexShader: BARREL_VERTEX_SHADER,
      fragmentShader: BARREL_FRAGMENT_SHADER,
      uniforms: {
        uTexture: { value: this.renderTarget.texture },
        uK1: { value: this.k1 },
        uOffsetX: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
    })

    const quad = new THREE.Mesh(this.postGeometry, this.postMaterial)

    this.postScene.add(quad)
  }

  setStereoEnabled(enabled: boolean): void {
    this.stereoEnabled = enabled
  }

  isStereoEnabled(): boolean {
    return this.stereoEnabled
  }

  setK1(value: number): number {
    this.k1 = clampK1(value)
    this.postMaterial.uniforms.uK1.value = this.k1

    return this.k1
  }

  getK1(): number {
    return this.k1
  }

  setIpdOffset(value: number): number {
    this.ipdOffset = clampIpdOffset(value)

    return this.ipdOffset
  }

  getIpdOffset(): number {
    return this.ipdOffset
  }

  setEyeSep(value: number): number {
    this.eyeSep = clampEyeSep(value)

    return this.eyeSep
  }

  getEyeSep(): number {
    return this.eyeSep
  }

  resize(params: StereoResizeParams): void {
    this.width = Math.max(1, params.width)
    this.height = Math.max(1, params.height)
    this.pixelRatio = params.pixelRatio ?? (window.devicePixelRatio || 1)

    this.renderer.setPixelRatio(this.pixelRatio)
    this.renderer.setSize(this.width, this.height)

    const halfPhysicalWidth = Math.max(
      1,
      Math.floor((this.width / 2) * this.pixelRatio),
    )
    const physicalHeight = Math.max(
      1,
      Math.floor(this.height * this.pixelRatio),
    )

    this.renderTarget.setSize(halfPhysicalWidth, physicalHeight)
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    if (!this.stereoEnabled) {
      const targetAspect = this.width / this.height

      if (Math.abs(camera.aspect - targetAspect) > 0.0001) {
        camera.aspect = targetAspect
        camera.updateProjectionMatrix()
      }

      this.renderer.setRenderTarget(null)
      this.renderer.setScissorTest(false)
      this.renderer.setViewport(0, 0, this.width, this.height)
      this.renderer.render(scene, camera)

      return
    }

    const halfWidth = Math.floor(this.width / 2)
    const rightWidth = this.width - halfWidth
    const halfEyeSep = this.eyeSep * 0.5
    const prevAutoClear = this.renderer.autoClear

    scene.updateMatrixWorld()
    camera.updateMatrixWorld()

    this.renderer.autoClear = false
    this.renderer.setRenderTarget(null)
    this.renderer.setScissorTest(false)
    this.renderer.clear()

    this.renderEye({
      scene,
      camera,
      eyeOffsetX: -halfEyeSep,
      uvOffsetX: this.ipdOffset,
      viewportX: 0,
      viewportWidth: halfWidth,
      viewportHeight: this.height,
    })

    this.renderEye({
      scene,
      camera,
      eyeOffsetX: halfEyeSep,
      uvOffsetX: -this.ipdOffset,
      viewportX: halfWidth,
      viewportWidth: rightWidth,
      viewportHeight: this.height,
    })

    this.renderer.setScissorTest(false)
    this.renderer.autoClear = prevAutoClear
  }

  private renderEye(params: RenderEyeParams): void {
    const {
      scene,
      camera,
      eyeOffsetX,
      uvOffsetX,
      viewportX,
      viewportWidth,
      viewportHeight,
    } = params

    camera.matrixWorld.decompose(
      this.worldPosition,
      this.worldQuaternion,
      this.worldScale,
    )

    this.eyeCamera.fov = camera.fov
    this.eyeCamera.near = camera.near
    this.eyeCamera.far = camera.far
    this.eyeCamera.aspect = Math.max(1, viewportWidth) / viewportHeight
    this.eyeCamera.position.copy(this.worldPosition)
    this.eyeCamera.quaternion.copy(this.worldQuaternion)
    this.eyeCamera.translateX(eyeOffsetX)
    this.eyeCamera.updateProjectionMatrix()
    this.eyeCamera.updateMatrixWorld()

    this.renderer.setRenderTarget(this.renderTarget)
    this.renderer.setScissorTest(false)
    this.renderer.clear()
    this.renderer.render(scene, this.eyeCamera)

    this.renderer.setRenderTarget(null)
    this.renderer.setScissorTest(true)
    this.renderer.setScissor(viewportX, 0, viewportWidth, viewportHeight)
    this.renderer.setViewport(viewportX, 0, viewportWidth, viewportHeight)

    this.postMaterial.uniforms.uOffsetX.value = uvOffsetX
    this.renderer.render(this.postScene, this.postCamera)
  }

  dispose(): void {
    this.renderTarget.dispose()
    this.postGeometry.dispose()
    this.postMaterial.dispose()
  }
}
