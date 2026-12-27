import * as THREE from 'three'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { HeadTrackerStatus } from './types.ts'

interface DeviceOrientationWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

const Z_AXIS = new THREE.Vector3(0, 0, 1)
const Q_NEG_HALF_PI_X = new THREE.Quaternion(
  -Math.sqrt(0.5),
  0,
  0,
  Math.sqrt(0.5),
)

function getScreenOrientationRad(): number {
  const angle = window.screen?.orientation?.angle ?? 0

  return THREE.MathUtils.degToRad(angle)
}

export interface HeadTrackerOptions {
  camera: THREE.PerspectiveCamera
  cameraRig: THREE.Group
  controls: OrbitControls
  onStatusChange?: (status: HeadTrackerStatus) => void
}

export class HeadTracker {
  private readonly camera: THREE.PerspectiveCamera
  private readonly cameraRig: THREE.Group
  private readonly controls: OrbitControls
  private readonly onStatusChange?: (status: HeadTrackerStatus) => void

  private readonly devEuler = new THREE.Euler()
  private readonly cameraEuler = new THREE.Euler()
  private readonly screenQuat = new THREE.Quaternion()

  private status: HeadTrackerStatus = 'inactive'
  private screenOrientationRad = 0
  private latestEvent: DeviceOrientationEvent | null = null
  private needsRecenter = false
  private listenersAttached = false

  private readonly handleDeviceOrientation = (
    event: DeviceOrientationEvent,
  ): void => {
    if (event.alpha === null && event.beta === null && event.gamma === null) {
      return
    }

    this.latestEvent = event
  }

  private readonly handleOrientationChange = (): void => {
    this.screenOrientationRad = getScreenOrientationRad()
  }

  constructor(options: HeadTrackerOptions) {
    this.camera = options.camera
    this.cameraRig = options.cameraRig
    this.controls = options.controls
    this.onStatusChange = options.onStatusChange
  }

  getStatus(): HeadTrackerStatus {
    return this.status
  }

  isGyroActive(): boolean {
    return this.status === 'active'
  }

  async enableGyro(): Promise<boolean> {
    if (typeof DeviceOrientationEvent === 'undefined') {
      this.setStatus('unsupported')

      return false
    }

    const ctor = DeviceOrientationEvent as unknown as
      DeviceOrientationWithPermission

    if (typeof ctor.requestPermission === 'function') {
      try {
        const permission = await ctor.requestPermission()

        if (permission !== 'granted') {
          this.setStatus('denied')

          return false
        }
      } catch {
        this.setStatus('denied')

        return false
      }
    }

    if (!this.listenersAttached) {
      this.screenOrientationRad = getScreenOrientationRad()
      window.addEventListener(
        'deviceorientation',
        this.handleDeviceOrientation,
      )
      window.addEventListener(
        'orientationchange',
        this.handleOrientationChange,
      )
      this.listenersAttached = true
    }

    this.needsRecenter = true
    this.controls.enabled = false
    this.setStatus('active')

    return true
  }

  disableGyro(): void {
    if (this.listenersAttached) {
      window.removeEventListener(
        'deviceorientation',
        this.handleDeviceOrientation,
      )
      window.removeEventListener(
        'orientationchange',
        this.handleOrientationChange,
      )
      this.listenersAttached = false
    }

    this.latestEvent = null
    this.needsRecenter = false
    this.controls.enabled = true
    this.setStatus('inactive')
  }

  recenter(): void {
    if (this.status === 'active') {
      this.needsRecenter = true

      return
    }

    this.cameraRig.rotation.set(0, 0, 0)
    this.camera.position.set(0, 0, 0.01)
    this.controls.target.set(0, 0, -2)
    this.controls.update()
  }

  update(): void {
    if (this.status === 'active' && this.latestEvent) {
      const alpha = THREE.MathUtils.degToRad(this.latestEvent.alpha ?? 0)
      const beta = THREE.MathUtils.degToRad(this.latestEvent.beta ?? 0)
      const gamma = THREE.MathUtils.degToRad(this.latestEvent.gamma ?? 0)

      this.devEuler.set(beta, alpha, -gamma, 'YXZ')
      this.camera.quaternion.setFromEuler(this.devEuler)
      this.camera.quaternion.multiply(Q_NEG_HALF_PI_X)
      this.camera.quaternion.multiply(
        this.screenQuat.setFromAxisAngle(Z_AXIS, -this.screenOrientationRad),
      )

      if (this.needsRecenter) {
        this.cameraEuler.setFromQuaternion(this.camera.quaternion, 'YXZ')
        this.cameraRig.rotation.y = -this.cameraEuler.y
        this.needsRecenter = false
      }

      this.cameraRig.updateMatrixWorld(true)

      return
    }

    this.controls.update()
    this.cameraRig.updateMatrixWorld(true)
  }

  dispose(): void {
    this.disableGyro()
  }

  private setStatus(nextStatus: HeadTrackerStatus): void {
    if (this.status === nextStatus) {
      return
    }

    this.status = nextStatus
    this.onStatusChange?.(nextStatus)
  }
}
