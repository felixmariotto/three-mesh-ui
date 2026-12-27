import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GazePointer, InteractionManager, update } from 'three-vr-ui'
import { createCalibrationPanel } from './calibration-panel.ts'
import { HeadTracker } from './head-tracker.ts'
import { MobileVRSession } from './mobile-vr-session.ts'
import { StereoBarrelRenderer } from './stereo-barrel-renderer.ts'
import {
  ANALOG_VR_DEFAULTS,
  type AnalogVRLoopCallbacks,
  type AnalogVRSceneContext,
  type AnalogVRSceneOptions,
  type CalibrationPanelHandle,
} from './types.ts'

function createHorizonGrid(): THREE.Group {
  const group = new THREE.Group()
  const size = ANALOG_VR_DEFAULTS.gridSize
  const divisions = ANALOG_VR_DEFAULTS.gridDivisions
  const step = size / divisions
  const half = size * 0.5
  const count = (divisions + 1) * (divisions + 1)
  const positions = new Float32Array(count * 3)

  let offset = 0

  for (let ix = 0; ix <= divisions; ix++) {
    const x = -half + ix * step

    for (let iz = 0; iz <= divisions; iz++) {
      const z = -half + iz * step

      positions[offset] = x
      positions[offset + 1] = 0
      positions[offset + 2] = z
      offset += 3
    }
  }

  const geometry = new THREE.BufferGeometry()

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const material = new THREE.PointsMaterial({
    color: 0x36a895,
    size: 0.02,
    sizeAttenuation: true,
  })

  group.add(new THREE.Points(geometry, material))

  return group
}

export function createAnalogVRScene(
  options: AnalogVRSceneOptions = {},
): AnalogVRSceneContext {
  const {
    backgroundColor = ANALOG_VR_DEFAULTS.backgroundColor,
    fogDensity = ANALOG_VR_DEFAULTS.fogDensity,
    fov = ANALOG_VR_DEFAULTS.fov,
    near = ANALOG_VR_DEFAULTS.near,
    far = ANALOG_VR_DEFAULTS.far,
    eyeHeight = ANALOG_VR_DEFAULTS.eyeHeight,
    initialStereo = false,
    initialK1 = ANALOG_VR_DEFAULTS.k1,
    initialIpdOffset = ANALOG_VR_DEFAULTS.ipdOffset,
    initialEyeSep = ANALOG_VR_DEFAULTS.eyeSep,
    dwellTime = ANALOG_VR_DEFAULTS.dwellTime,
    reticleRadius = ANALOG_VR_DEFAULTS.reticleRadius,
    showCalibrationPanel = true,
    calibrationPosition = [0, 0.78, -1.85],
    calibrationRotationX = -0.35,
    onStateChange,
  } = options

  const scene = new THREE.Scene()
  const bgColor = new THREE.Color(backgroundColor)

  scene.background = bgColor
  scene.fog = new THREE.FogExp2(bgColor.getHex(), fogDensity)

  const gridGroup = createHorizonGrid()

  scene.add(gridGroup)

  const hemiLight = new THREE.HemisphereLight(0xe2e8f0, 0x0f172a, 1.1)
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.0)

  dirLight.position.set(3, 6, 3)
  scene.add(hemiLight, dirLight)

  const cameraRig = new THREE.Group()

  cameraRig.position.set(0, eyeHeight, 0)
  scene.add(cameraRig)

  const width = Math.max(1, window.innerWidth)
  const height = Math.max(1, window.innerHeight)
  const camera = new THREE.PerspectiveCamera(fov, width / height, near, far)

  camera.position.set(0, 0, 0.01)
  cameraRig.add(camera)

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  })

  renderer.setPixelRatio(window.devicePixelRatio || 1)
  renderer.setSize(width, height)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  document.body.appendChild(renderer.domElement)

  const controls = new OrbitControls(camera, renderer.domElement)

  controls.enableDamping = true
  controls.enablePan = false
  controls.enableZoom = false
  controls.target.set(0, 0, -2)
  controls.update()

  const stereo = new StereoBarrelRenderer({
    renderer,
    initialStereo,
    initialK1,
    initialIpdOffset,
    initialEyeSep,
  })

  let calibrationPanel: CalibrationPanelHandle | null = null

  const notifyAll = (): void => {
    calibrationPanel?.sync()
    onStateChange?.()
  }

  const headTracker = new HeadTracker({
    camera,
    cameraRig,
    controls,
    onStatusChange: notifyAll,
  })

  const session = new MobileVRSession({
    stereo,
    headTracker,
    onStateChange: notifyAll,
  })

  const interaction = new InteractionManager({ camera })
  const gaze = new GazePointer({
    camera,
    interaction,
    domElement: renderer.domElement,
    dwellTime,
    reticle: {
      color: 0xe2e8f0,
      hoverColor: 0xff0000,
      hoverScale: 1.45,
      radius: reticleRadius,
      distance: 1.6,
      surfaceOffset: 0.03,
    },
  })

  if (gaze.reticle) {
    scene.add(gaze.reticle)
  }

  if (showCalibrationPanel) {
    calibrationPanel = createCalibrationPanel({
      interaction,
      stereo,
      headTracker,
      session,
      onStateChange: notifyAll,
    })
    calibrationPanel.group.position.set(
      calibrationPosition[0],
      calibrationPosition[1],
      calibrationPosition[2],
    )
    calibrationPanel.group.rotation.x = calibrationRotationX
    scene.add(calibrationPanel.group)
  }

  const handleResize = (): void => {
    stereo.resize({
      width: window.innerWidth,
      height: window.innerHeight,
      pixelRatio: window.devicePixelRatio || 1,
    })
  }

  window.addEventListener('resize', handleResize)

  const clock = new THREE.Clock()

  const start = (callbacks: AnalogVRLoopCallbacks = {}): void => {
    renderer.setAnimationLoop(() => {
      const delta = clock.getDelta()

      update(delta)
      headTracker.update()
      gaze.update(delta)
      callbacks.beforeRender?.(delta)
      stereo.render(scene, camera)
      callbacks.afterRender?.(delta)
    })
  }

  const dispose = (): void => {
    renderer.setAnimationLoop(null)
    window.removeEventListener('resize', handleResize)
    calibrationPanel?.dispose()

    if (gaze.reticle) {
      scene.remove(gaze.reticle)
    }

    gaze.dispose()
    interaction.dispose()
    session.dispose()
    headTracker.dispose()
    stereo.dispose()
    controls.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }

  return {
    scene,
    camera,
    cameraRig,
    renderer,
    controls,
    stereo,
    headTracker,
    session,
    interaction,
    gaze,
    calibrationPanel,
    start,
    dispose,
  }
}
