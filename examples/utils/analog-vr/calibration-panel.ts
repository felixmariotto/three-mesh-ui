import * as THREE from 'three'
import { Block, type InteractionManager, Text } from 'three-vr-ui'
import { ROBOTO_FONT } from '../fonts.ts'
import type { HeadTracker } from './head-tracker.ts'
import type { MobileVRSession } from './mobile-vr-session.ts'
import type { StereoBarrelRenderer } from './stereo-barrel-renderer.ts'
import { ANALOG_VR_DEFAULTS, type CalibrationPanelHandle } from './types.ts'

export interface CalibrationPanelOptions {
  interaction: InteractionManager
  stereo: StereoBarrelRenderer
  headTracker: HeadTracker
  session: MobileVRSession
  onStateChange?: () => void
}

interface CalibButtonParams {
  label: string
  width: number
  baseColor: number
  onClick: () => void
}

export function createCalibrationPanel(
  options: CalibrationPanelOptions,
): CalibrationPanelHandle {
  const { interaction, stereo, headTracker, session, onStateChange } = options
  const registeredButtons: Block[] = []

  const panel = new Block({
    width: 1.56,
    height: 0.48,
    padding: 0.04,
    borderRadius: 0.05,
    borderWidth: 0.004,
    borderColor: new THREE.Color(0x44ddc1),
    borderOpacity: 0.45,
    backgroundColor: new THREE.Color(0x0f172a),
    backgroundOpacity: 0.88,
    contentDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontFamily: ROBOTO_FONT.fontFamily,
    fontTexture: ROBOTO_FONT.fontTexture,
  })

  const makeButton = (params: CalibButtonParams): Block => {
    const btn = new Block({
      width: params.width,
      height: 0.12,
      margin: 0.012,
      borderRadius: 0.03,
      justifyContent: 'center',
      alignItems: 'center',
      offset: 0.02,
    })

    btn.add(
      new Text({
        content: params.label,
        fontSize: 0.042,
        fontColor: new THREE.Color(0xf8fafc),
      }),
    )

    btn.setupState({
      state: 'idle',
      attributes: {
        offset: 0.02,
        backgroundColor: new THREE.Color(params.baseColor),
        backgroundOpacity: 0.9,
      },
      transition: { duration: 0.1 },
    })

    btn.setupState({
      state: 'hovered',
      attributes: {
        offset: 0.035,
        backgroundColor: new THREE.Color(params.baseColor).offsetHSL(
          0,
          0,
          0.12,
        ),
        backgroundOpacity: 1,
      },
      transition: { duration: 0.1 },
    })

    btn.setupState({
      state: 'selected',
      attributes: {
        offset: 0.01,
        backgroundColor: new THREE.Color(0x44ddc1),
        backgroundOpacity: 1,
      },
      transition: { duration: 0.06 },
    })

    btn.setState('idle')
    interaction.add(btn, { onClick: params.onClick })
    registeredButtons.push(btn)

    return btn
  }

  const titleRow = new Block({
    width: 1.46,
    height: 0.08,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundOpacity: 0,
  })

  titleRow.add(
    new Text({
      content: 'OPTICAL CALIBRATION (ANALOG VR)',
      fontSize: 0.036,
      fontColor: new THREE.Color(0x44ddc1),
    }),
  )

  const k1Text = new Text({
    content: '',
    fontSize: 0.04,
    fontColor: new THREE.Color(0xe2e8f0),
  })

  const ipdText = new Text({
    content: '',
    fontSize: 0.04,
    fontColor: new THREE.Color(0xe2e8f0),
  })

  const modeBtnText = new Text({
    content: '',
    fontSize: 0.04,
    fontColor: new THREE.Color(0x0b1120),
  })

  const sync = (): void => {
    k1Text.set({ content: `k1: ${stereo.getK1().toFixed(2)}` })
    ipdText.set({ content: `IPD: ${stereo.getIpdOffset().toFixed(3)}` })
    modeBtnText.set({
      content: stereo.isStereoEnabled() ? 'Mode: Stereo' : 'Mode: Mono',
    })
  }

  const controlsRow = new Block({
    width: 1.46,
    height: 0.15,
    contentDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundOpacity: 0,
  })

  const k1Group = new Block({
    width: 0.68,
    height: 0.14,
    contentDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundOpacity: 0,
  })

  const k1Readout = new Block({
    width: 0.28,
    height: 0.11,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: new THREE.Color(0x1e293b),
    backgroundOpacity: 0.85,
    borderRadius: 0.02,
  })

  k1Readout.add(k1Text)
  k1Group.add(
    makeButton({
      label: '-',
      width: 0.13,
      baseColor: 0x334155,
      onClick: () => {
        stereo.setK1(stereo.getK1() - ANALOG_VR_DEFAULTS.k1Step)
        sync()
        onStateChange?.()
      },
    }),
    k1Readout,
    makeButton({
      label: '+',
      width: 0.13,
      baseColor: 0x334155,
      onClick: () => {
        stereo.setK1(stereo.getK1() + ANALOG_VR_DEFAULTS.k1Step)
        sync()
        onStateChange?.()
      },
    }),
  )

  const ipdGroup = new Block({
    width: 0.72,
    height: 0.14,
    contentDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundOpacity: 0,
  })

  const ipdReadout = new Block({
    width: 0.34,
    height: 0.11,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: new THREE.Color(0x1e293b),
    backgroundOpacity: 0.85,
    borderRadius: 0.02,
  })

  ipdReadout.add(ipdText)
  ipdGroup.add(
    makeButton({
      label: '-',
      width: 0.13,
      baseColor: 0x334155,
      onClick: () => {
        stereo.setIpdOffset(stereo.getIpdOffset() - ANALOG_VR_DEFAULTS.ipdStep)
        sync()
        onStateChange?.()
      },
    }),
    ipdReadout,
    makeButton({
      label: '+',
      width: 0.13,
      baseColor: 0x334155,
      onClick: () => {
        stereo.setIpdOffset(stereo.getIpdOffset() + ANALOG_VR_DEFAULTS.ipdStep)
        sync()
        onStateChange?.()
      },
    }),
  )

  controlsRow.add(k1Group, ipdGroup)

  const actionsRow = new Block({
    width: 1.46,
    height: 0.15,
    contentDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundOpacity: 0,
  })

  const recenterBtn = makeButton({
    label: 'Recenter',
    width: 0.52,
    baseColor: 0x1d4ed8,
    onClick: () => {
      headTracker.recenter()
      onStateChange?.()
    },
  })

  const stereoToggleBtn = new Block({
    width: 0.58,
    height: 0.12,
    margin: 0.012,
    borderRadius: 0.03,
    justifyContent: 'center',
    alignItems: 'center',
    offset: 0.02,
  })

  stereoToggleBtn.add(modeBtnText)
  stereoToggleBtn.setupState({
    state: 'idle',
    attributes: {
      offset: 0.02,
      backgroundColor: new THREE.Color(0x44ddc1),
      backgroundOpacity: 0.92,
    },
    transition: { duration: 0.1 },
  })
  stereoToggleBtn.setupState({
    state: 'hovered',
    attributes: {
      offset: 0.035,
      backgroundColor: new THREE.Color(0x68fadd),
      backgroundOpacity: 1,
    },
    transition: { duration: 0.1 },
  })
  stereoToggleBtn.setupState({
    state: 'selected',
    attributes: {
      offset: 0.01,
      backgroundColor: new THREE.Color(0x00bfa5),
      backgroundOpacity: 1,
    },
    transition: { duration: 0.06 },
  })
  stereoToggleBtn.setState('idle')

  interaction.add(stereoToggleBtn, {
    onClick: () => {
      session.toggleStereo()
      sync()
    },
  })
  registeredButtons.push(stereoToggleBtn)

  actionsRow.add(recenterBtn, stereoToggleBtn)
  panel.add(titleRow, controlsRow, actionsRow)

  sync()

  const setVisible = (visible: boolean): void => {
    panel.visible = visible
  }

  const isVisible = (): boolean => panel.visible

  const dispose = (): void => {
    for (const btn of registeredButtons) {
      interaction.remove(btn)
    }

    registeredButtons.length = 0
  }

  return {
    group: panel,
    sync,
    setVisible,
    isVisible,
    dispose,
  }
}
