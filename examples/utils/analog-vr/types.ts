import type * as THREE from 'three'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Block, GazePointer, InteractionManager } from 'three-vr-ui'
import type { HeadTracker } from './head-tracker.ts'
import type { MobileVRSession } from './mobile-vr-session.ts'
import type { StereoBarrelRenderer } from './stereo-barrel-renderer.ts'

export const ANALOG_VR_DEFAULTS = {
  backgroundColor: 0x0c111b,
  fogDensity: 0.045,
  fov: 75,
  near: 0.1,
  far: 120,
  eyeHeight: 1.6,
  eyeSep: 0.064,
  eyeSepMin: 0.04,
  eyeSepMax: 0.085,
  k1: 0.15,
  k1Min: 0,
  k1Max: 0.4,
  k1Step: 0.02,
  ipdOffset: -0.06,
  ipdMin: -0.12,
  ipdMax: 0.04,
  ipdStep: 0.005,
  dwellTime: 1.2,
  reticleRadius: 0.016,
  gridSize: 16,
  gridDivisions: 16,
} as const

export type HeadTrackerStatus =
  | 'inactive'
  | 'active'
  | 'unsupported'
  | 'denied'

export interface AnalogVRLoopCallbacks {
  beforeRender?: (deltaSeconds: number) => void
  afterRender?: (deltaSeconds: number) => void
}

export interface AnalogVRSceneOptions {
  backgroundColor?: THREE.ColorRepresentation
  fogDensity?: number
  fov?: number
  near?: number
  far?: number
  eyeHeight?: number
  initialStereo?: boolean
  initialK1?: number
  initialIpdOffset?: number
  initialEyeSep?: number
  dwellTime?: number
  reticleRadius?: number
  showCalibrationPanel?: boolean
  calibrationPosition?: readonly [number, number, number]
  calibrationRotationX?: number
  onStateChange?: () => void
}

export interface CalibrationPanelHandle {
  readonly group: Block
  sync: () => void
  setVisible: (visible: boolean) => void
  isVisible: () => boolean
  dispose: () => void
}

export interface AnalogVRSceneContext {
  readonly scene: THREE.Scene
  readonly camera: THREE.PerspectiveCamera
  readonly cameraRig: THREE.Group
  readonly renderer: THREE.WebGLRenderer
  readonly controls: OrbitControls
  readonly stereo: StereoBarrelRenderer
  readonly headTracker: HeadTracker
  readonly session: MobileVRSession
  readonly interaction: InteractionManager
  readonly gaze: GazePointer
  readonly calibrationPanel: CalibrationPanelHandle | null
  readonly start: (callbacks?: AnalogVRLoopCallbacks) => void
  readonly dispose: () => void
}

function clampRounded(
  value: number,
  bounds: readonly [number, number],
): number {
  const [min, max] = bounds
  const clamped = Math.min(max, Math.max(min, value))

  return Math.round(clamped * 1000) / 1000
}

export function clampK1(value: number): number {
  return clampRounded(value, [
    ANALOG_VR_DEFAULTS.k1Min,
    ANALOG_VR_DEFAULTS.k1Max,
  ])
}

export function clampIpdOffset(value: number): number {
  return clampRounded(value, [
    ANALOG_VR_DEFAULTS.ipdMin,
    ANALOG_VR_DEFAULTS.ipdMax,
  ])
}

export function clampEyeSep(value: number): number {
  return clampRounded(value, [
    ANALOG_VR_DEFAULTS.eyeSepMin,
    ANALOG_VR_DEFAULTS.eyeSepMax,
  ])
}
