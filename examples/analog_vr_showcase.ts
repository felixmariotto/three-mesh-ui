import * as THREE from 'three'
import { Block, type InteractionManager, Text } from 'three-vr-ui'
import {
  createAnalogVRScene,
  type HeadTrackerStatus,
} from './utils/analog-vr/index.ts'
import { ROBOTO_FONT } from './utils/fonts.ts'

type ShapeKind = 'torus' | 'icosa' | 'box'

interface ShowcaseButtonParams {
  interaction: InteractionManager
  label: string
  width: number
  baseColor: number
  onClick: () => void
}

const ACCENT_COLORS = {
  teal: 0x44ddc1,
  blue: 0x38bdf8,
  amber: 0xf59e0b,
} as const

window.addEventListener('load', init)

function createButton(params: ShowcaseButtonParams): {
  block: Block
  labelText: Text
} {
  const { interaction, label, width, baseColor, onClick } = params

  const block = new Block({
    width,
    height: 0.13,
    margin: 0.015,
    borderRadius: 0.032,
    justifyContent: 'center',
    alignItems: 'center',
    offset: 0.02,
  })

  const labelText = new Text({
    content: label,
    fontSize: 0.042,
    fontColor: new THREE.Color(0xf8fafc),
  })

  block.add(labelText)

  block.setupState({
    state: 'idle',
    attributes: {
      offset: 0.02,
      backgroundColor: new THREE.Color(baseColor),
      backgroundOpacity: 0.88,
    },
    transition: { duration: 0.1 },
  })

  block.setupState({
    state: 'hovered',
    attributes: {
      offset: 0.038,
      backgroundColor: new THREE.Color(baseColor).offsetHSL(0, 0, 0.12),
      backgroundOpacity: 1,
    },
    transition: { duration: 0.1 },
  })

  block.setupState({
    state: 'selected',
    attributes: {
      offset: 0.01,
      backgroundColor: new THREE.Color(0x0f172a),
      backgroundOpacity: 1,
    },
    transition: { duration: 0.06 },
  })

  block.setState('idle')
  interaction.add(block, { onClick })

  return { block, labelText }
}

function formatGyroStatus(status: HeadTrackerStatus): string {
  if (status === 'active') {
    return 'Active'
  }

  if (status === 'denied') {
    return 'Denied'
  }

  if (status === 'unsupported') {
    return 'Mouse'
  }

  return 'Mouse'
}

function init(): void {
  let currentFps = 60
  let syncTelemetry: () => void = () => {}

  const vr = createAnalogVRScene({
    initialStereo: false,
    showCalibrationPanel: true,
    calibrationPosition: [0, 0.78, -1.85],
    calibrationRotationX: -0.35,
    onStateChange: () => {
      syncTelemetry()
    },
  })

  // Centerpiece animated 3D object over the floor/horizon grid
  const centerpieceMaterial = new THREE.MeshStandardMaterial({
    color: ACCENT_COLORS.teal,
    roughness: 0.25,
    metalness: 0.35,
    flatShading: true,
  })

  const geometries: Record<ShapeKind, THREE.BufferGeometry> = {
    torus: new THREE.TorusKnotGeometry(0.28, 0.085, 80, 14),
    icosa: new THREE.IcosahedronGeometry(0.36, 1),
    box: new THREE.BoxGeometry(0.46, 0.46, 0.46),
  }

  const centerpiece = new THREE.Mesh(geometries.torus, centerpieceMaterial)

  centerpiece.position.set(0, 2.38, -3.1)
  vr.scene.add(centerpiece)

  let isRotating = true
  let fastDwell = false
  let dwellEnabled = true

  const getDwellSeconds = (): number => (fastDwell ? 0.7 : 1.2)

  const syncDwell = (): void => {
    vr.gaze.setDwellTime(dwellEnabled ? getDwellSeconds() : 0)
  }

  const setShape = (shape: ShapeKind): void => {
    centerpiece.geometry = geometries[shape]
    centerpieceMaterial.wireframe = shape === 'icosa'
  }

  const setAccent = (hex: number): void => {
    centerpieceMaterial.color.setHex(hex)
  }

  // Center spatial control panel
  const centerPanel = new Block({
    width: 1.62,
    height: 0.92,
    padding: 0.05,
    borderRadius: 0.06,
    borderWidth: 0.004,
    borderColor: new THREE.Color(0x38bdf8),
    borderOpacity: 0.45,
    backgroundColor: new THREE.Color(0x0f172a),
    backgroundOpacity: 0.88,
    contentDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontFamily: ROBOTO_FONT.fontFamily,
    fontTexture: ROBOTO_FONT.fontTexture,
  })

  centerPanel.position.set(0, 1.5, -2.1)
  vr.scene.add(centerPanel)

  const headerBlock = new Block({
    width: 1.5,
    height: 0.2,
    justifyContent: 'center',
    alignItems: 'center',
    contentDirection: 'column',
    backgroundColor: new THREE.Color(0x1e293b),
    backgroundOpacity: 0.75,
    borderRadius: 0.035,
  })

  const titleText = new Text({
    content: 'ANALOG VR SHOWCASE\n',
    fontSize: 0.052,
    fontColor: new THREE.Color(0x44ddc1),
  })

  const telemetryText = new Text({
    content: '',
    fontSize: 0.036,
    fontColor: new THREE.Color(0xcbd5e1),
  })

  headerBlock.add(titleText, telemetryText)

  syncTelemetry = (): void => {
    const mode = vr.stereo.isStereoEnabled() ? 'Stereo' : 'Mono'
    const gyro = formatGyroStatus(vr.headTracker.getStatus())

    telemetryText.set({
      content: `Mode: ${mode}  |  Gyro: ${gyro}  |  ${currentFps} FPS`,
    })
  }

  const shapeRow = new Block({
    width: 1.5,
    height: 0.16,
    contentDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundOpacity: 0,
  })

  const torusBtn = createButton({
    interaction: vr.interaction,
    label: 'Torus',
    width: 0.45,
    baseColor: 0x1e3a5f,
    onClick: () => setShape('torus'),
  })

  const icosaBtn = createButton({
    interaction: vr.interaction,
    label: 'Icosa',
    width: 0.45,
    baseColor: 0x1e3a5f,
    onClick: () => setShape('icosa'),
  })

  const boxBtn = createButton({
    interaction: vr.interaction,
    label: 'Cube',
    width: 0.45,
    baseColor: 0x1e3a5f,
    onClick: () => setShape('box'),
  })

  shapeRow.add(torusBtn.block, icosaBtn.block, boxBtn.block)

  const colorRow = new Block({
    width: 1.5,
    height: 0.16,
    contentDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundOpacity: 0,
  })

  const tealBtn = createButton({
    interaction: vr.interaction,
    label: 'Teal',
    width: 0.45,
    baseColor: 0x0f766e,
    onClick: () => setAccent(ACCENT_COLORS.teal),
  })

  const blueBtn = createButton({
    interaction: vr.interaction,
    label: 'Blue',
    width: 0.45,
    baseColor: 0x0369a1,
    onClick: () => setAccent(ACCENT_COLORS.blue),
  })

  const amberBtn = createButton({
    interaction: vr.interaction,
    label: 'Amber',
    width: 0.45,
    baseColor: 0xb45309,
    onClick: () => setAccent(ACCENT_COLORS.amber),
  })

  colorRow.add(tealBtn.block, blueBtn.block, amberBtn.block)

  const utilRow = new Block({
    width: 1.5,
    height: 0.16,
    contentDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundOpacity: 0,
  })

  const motionBtn = createButton({
    interaction: vr.interaction,
    label: 'Rotation: ON',
    width: 0.68,
    baseColor: 0x334155,
    onClick: () => {
      isRotating = !isRotating
      motionBtn.labelText.set({
        content: isRotating ? 'Rotation: ON' : 'Rotation: OFF',
      })
    },
  })

  const calibBtn = createButton({
    interaction: vr.interaction,
    label: 'Calibration: ON',
    width: 0.68,
    baseColor: 0x334155,
    onClick: () => {
      if (!vr.calibrationPanel) {
        return
      }

      const nextVisible = !vr.calibrationPanel.isVisible()

      vr.calibrationPanel.setVisible(nextVisible)
      calibBtn.labelText.set({
        content: nextVisible ? 'Calibration: ON' : 'Calibration: OFF',
      })
    },
  })

  utilRow.add(motionBtn.block, calibBtn.block)
  centerPanel.add(headerBlock, shapeRow, colorRow, utilRow)

  // Left quick-guide & gaze controls panel
  const leftPanel = new Block({
    width: 1.02,
    height: 1.02,
    padding: 0.05,
    borderRadius: 0.06,
    borderWidth: 0.004,
    borderColor: new THREE.Color(0x44ddc1),
    borderOpacity: 0.35,
    backgroundColor: new THREE.Color(0x0f172a),
    backgroundOpacity: 0.85,
    contentDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontFamily: ROBOTO_FONT.fontFamily,
    fontTexture: ROBOTO_FONT.fontTexture,
  })

  leftPanel.position.set(-1.58, 1.5, -1.72)
  leftPanel.rotation.y = 0.45
  vr.scene.add(leftPanel)

  const guideTextBlock = new Block({
    width: 0.9,
    height: 0.42,
    padding: 0.03,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: new THREE.Color(0x1e293b),
    backgroundOpacity: 0.7,
    borderRadius: 0.03,
  })

  guideTextBlock.add(
    new Text({
      content:
        'QUICK GUIDE\n\nLook at a button to trigger with Dwell or tap the screen / Cardboard button.\n\nPC keys: V Stereo, R Recenter, [ ] k1, - = IPD',
      fontSize: 0.036,
      fontColor: new THREE.Color(0xe2e8f0),
    }),
  )

  const dwellToggleBtn = createButton({
    interaction: vr.interaction,
    label: 'Dwell: ON',
    width: 0.88,
    baseColor: 0x0f766e,
    onClick: () => {
      dwellEnabled = !dwellEnabled
      syncDwell()
      dwellToggleBtn.labelText.set({
        content: dwellEnabled ? 'Dwell: ON' : 'Dwell: OFF',
      })
    },
  })

  const dwellBtn = createButton({
    interaction: vr.interaction,
    label: 'Delay: 1.2s',
    width: 0.88,
    baseColor: 0x334155,
    onClick: () => {
      fastDwell = !fastDwell
      syncDwell()
      dwellBtn.labelText.set({
        content: `Delay: ${getDwellSeconds().toFixed(1)}s`,
      })
    },
  })

  const quickRecenterBtn = createButton({
    interaction: vr.interaction,
    label: 'Recenter view',
    width: 0.88,
    baseColor: 0x1d4ed8,
    onClick: () => {
      vr.headTracker.recenter()
    },
  })

  leftPanel.add(
    guideTextBlock,
    dwellToggleBtn.block,
    dwellBtn.block,
    quickRecenterBtn.block,
  )

  syncTelemetry()

  let frameCount = 0
  let fpsAccumulator = 0

  vr.start({
    beforeRender: (delta) => {
      if (isRotating) {
        centerpiece.rotation.y += delta * 0.7
        centerpiece.rotation.x += delta * 0.35
      }

      frameCount += 1
      fpsAccumulator += delta

      if (fpsAccumulator >= 0.75) {
        currentFps = Math.round(frameCount / fpsAccumulator)
        frameCount = 0
        fpsAccumulator = 0
        syncTelemetry()
      }
    },
  })
}
