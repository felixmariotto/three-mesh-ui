import * as THREE from 'three'
import {
  AlignContent,
  AlignItems,
  AlignSelf,
  Block,
  Display,
  Easings,
  GridAutoFlow,
  InteractionManager,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  Text,
  type AlignContentValue,
  type GridTemplateValue,
  type JustifyContentValue,
} from 'three-vr-ui'
import { createDemoScene } from './utils/createDemoScene.ts'
import { ROBOTO_FONT } from './utils/fonts.ts'

interface DashboardPreset {
  readonly name: string
  readonly columns: GridTemplateValue
  readonly columnGap: number
  readonly rowGap: number
  readonly heroSpan: number
}

const PRESETS: readonly DashboardPreset[] = [
  {
    name: 'Mission HUD (4 cols)',
    columns: [0.46, '1fr', '1fr', { min: 0.44, max: '1fr' }],
    columnGap: 0.04,
    rowGap: 0.04,
    heroSpan: 2,
  },
  {
    name: 'Wide Focus (2fr hero)',
    columns: [0.44, '2fr', '1fr', '1fr'],
    columnGap: 0.055,
    rowGap: 0.05,
    heroSpan: 2,
  },
  {
    name: 'Balanced Equal (4x1fr)',
    columns: 4,
    columnGap: 0.03,
    rowGap: 0.03,
    heroSpan: 2,
  },
]

const DISTRIBUTION_MODES: readonly (JustifyContentValue & AlignContentValue)[] =
  [
    JustifyContent.START,
    JustifyContent.CENTER,
    JustifyContent.END,
    JustifyContent.SPACE_BETWEEN,
    JustifyContent.SPACE_AROUND,
    JustifyContent.SPACE_EVENLY,
  ]

const GAP_STEPS: readonly number[] = [0.02, 0.04, 0.07]

const HOVER_TRANSITION = {
  duration: 0.14,
  easing: Easings.easeOutCubic,
}

const PRESS_TRANSITION = {
  duration: 0.08,
  easing: Easings.easeOutQuad,
}

window.addEventListener('load', init)

function createInteractiveButton(params: {
  readonly interaction: InteractionManager
  readonly label: string
  readonly baseColor: number
  readonly hoverColor: number
  readonly activeColor?: number
  readonly fontSize?: number
  readonly height?: number
  readonly onClick: () => void
}): { readonly block: Block; readonly labelText: Text } {
  const {
    interaction,
    label,
    baseColor,
    hoverColor,
    activeColor = 0x0ea5e9,
    fontSize = 0.036,
    height,
    onClick,
  } = params
  const block = new Block({
    height,
    padding: [0.022, 0.03],
    borderRadius: 0.018,
    justifyContent: JustifyContent.CENTER,
    alignItems: AlignItems.CENTER,
    backgroundColor: new THREE.Color(baseColor),
    backgroundOpacity: 0.95,
  })
  const labelText = new Text({ content: label, fontSize })

  block.add(labelText)
  block.setupState({
    state: 'idle',
    attributes: {
      backgroundColor: new THREE.Color(baseColor),
      offset: 0,
    },
    transition: HOVER_TRANSITION,
  })
  block.setupState({
    state: 'hovered',
    attributes: {
      backgroundColor: new THREE.Color(hoverColor),
      offset: 0.008,
    },
    transition: HOVER_TRANSITION,
  })
  block.setupState({
    state: 'selected',
    attributes: {
      backgroundColor: new THREE.Color(activeColor),
      offset: 0.002,
    },
    transition: PRESS_TRANSITION,
  })
  block.setState('idle')
  interaction.add(block, { onClick })

  return { block, labelText }
}

function makeKpiTile(params: {
  readonly title: string
  readonly initialValue: string
  readonly accent: number
}): { readonly tile: Block; readonly valueText: Text } {
  const tile = new Block({
    padding: 0.03,
    gap: 0.01,
    borderRadius: 0.018,
    contentDirection: 'column',
    justifyContent: JustifyContent.CENTER,
    alignItems: AlignItems.CENTER,
    backgroundColor: new THREE.Color(0x0f172a),
    backgroundOpacity: 0.85,
    borderWidth: 0.004,
    borderColor: new THREE.Color(params.accent),
  })
  const valueText = new Text({
    content: params.initialValue,
    fontSize: 0.056,
    fontColor: new THREE.Color(params.accent),
  })

  tile.add(
    valueText,
    new Text({
      content: params.title,
      fontSize: 0.03,
      fontColor: new THREE.Color(0x94a3b8),
    }),
  )

  return { tile, valueText }
}

function buildMainDashboard(params: {
  readonly scene: THREE.Scene
  readonly interaction: InteractionManager
}): { readonly updateTelemetry: (elapsed: number) => void } {
  const { scene, interaction } = params

  let presetIndex = 0
  let gapIndex = 1
  let heroExpanded = false

  const dashboard = new Block({
    display: Display.GRID,
    width: 2.35,
    padding: 0.06,
    columnGap: PRESETS[0].columnGap,
    rowGap: PRESETS[0].rowGap,
    borderRadius: 0.04,
    gridTemplateColumns: PRESETS[0].columns,
    gridTemplateRows: [0.18, 0.56, 0.28],
    backgroundGradient: {
      colors: [new THREE.Color(0x0f172a), new THREE.Color(0x1e293b)],
      angle: 160,
    },
    borderWidth: 0.006,
    borderColor: new THREE.Color(0x334155),
    ...ROBOTO_FONT,
  })

  dashboard.position.set(-0.55, 1.42, -1.95)
  dashboard.rotation.y = 0.14
  scene.add(dashboard)

  // Row 1: Full-width Header (gridColumn: { start: 1, span: 4 })
  const header = new Block({
    display: Display.GRID,
    gridColumn: { start: 1, span: 4 },
    gridRow: 1,
    padding: [0.025, 0.045],
    columnGap: 0.04,
    borderRadius: 0.022,
    gridTemplateColumns: ['1fr', 'auto'],
    alignItems: AlignItems.CENTER,
    backgroundGradient: {
      colors: [new THREE.Color(0x0369a1), new THREE.Color(0x1d4ed8)],
      angle: 90,
    },
  })
  const headerTitle = new Text({
    content: 'VR Mission Control  |  Interactive Grid Dashboard',
    fontSize: 0.052,
  })
  const headerBadge = new Block({
    padding: [0.015, 0.035],
    borderRadius: 0.015,
    backgroundColor: new THREE.Color(0x0f172a),
    backgroundOpacity: 0.65,
    justifyContent: JustifyContent.CENTER,
    alignItems: AlignItems.CENTER,
  })
  const statusText = new Text({
    content: PRESETS[0].name,
    fontSize: 0.034,
    fontColor: new THREE.Color(0x38bdf8),
  })

  headerBadge.add(statusText)
  header.add(
    new Block({
      justifyContent: JustifyContent.CENTER,
      alignItems: AlignItems.START,
      backgroundOpacity: 0,
    }).add(headerTitle),
    headerBadge,
  )

  // Left Sidebar: col 1, spans rows 2..3
  const sidebar = new Block({
    display: Display.GRID,
    gridColumn: 1,
    gridRow: { start: 2, span: 2 },
    padding: 0.035,
    rowGap: 0.028,
    borderRadius: 0.024,
    gridTemplateColumns: ['1fr'],
    gridAutoRows: 'auto',
    alignContent: AlignContent.START,
    backgroundColor: new THREE.Color(0x111827),
    backgroundOpacity: 0.9,
  })
  const sidebarLabel = new Block({
    padding: [0.01, 0.01],
    backgroundOpacity: 0,
    justifyContent: JustifyContent.CENTER,
  }).add(
    new Text({
      content: 'LAYOUT PRESETS',
      fontSize: 0.032,
      fontColor: new THREE.Color(0x94a3b8),
    }),
  )

  sidebar.add(sidebarLabel)

  // Hero Telemetry Card (col 2..3, row 2) with nested 2x2 KPI sub-grid
  const heroCard = new Block({
    display: Display.GRID,
    gridColumn: { start: 2, span: 2 },
    gridRow: 2,
    padding: 0.04,
    gap: 0.03,
    borderRadius: 0.024,
    gridTemplateColumns: 2,
    gridTemplateRows: ['auto', '1fr', '1fr'],
    backgroundColor: new THREE.Color(0x1e293b),
    backgroundOpacity: 0.95,
  })
  const heroTitleBar = new Block({
    gridColumn: { start: 1, span: 2 },
    backgroundOpacity: 0,
    justifyContent: JustifyContent.CENTER,
    alignItems: AlignItems.START,
  }).add(
    new Text({
      content: 'Nested 2x2 Telemetry Grid',
      fontSize: 0.042,
      fontColor: new THREE.Color(0xe2e8f0),
    }),
  )
  const kpiFps = makeKpiTile({
    title: 'FRAME RATE',
    initialValue: '90 FPS',
    accent: 0x34d399,
  })
  const kpiAlt = makeKpiTile({
    title: 'ALTITUDE',
    initialValue: '408 km',
    accent: 0x38bdf8,
  })
  const kpiBat = makeKpiTile({
    title: 'POWER CELL',
    initialValue: '94%',
    accent: 0xfbbf24,
  })
  const kpiSig = makeKpiTile({
    title: 'UPLINK',
    initialValue: '-42 dBm',
    accent: 0xa78bfa,
  })

  heroCard.add(
    heroTitleBar,
    kpiFps.tile,
    kpiAlt.tile,
    kpiBat.tile,
    kpiSig.tile,
  )

  // Right Keypad Card (col 4, row 2) with nested 3x3 interactive grid
  const keypadCard = new Block({
    display: Display.GRID,
    gridColumn: 4,
    gridRow: 2,
    padding: 0.035,
    gap: 0.02,
    borderRadius: 0.024,
    gridTemplateColumns: 3,
    gridTemplateRows: ['auto', '1fr', '1fr', '1fr'],
    backgroundColor: new THREE.Color(0x172554),
    backgroundOpacity: 0.92,
  })
  const keypadReadoutText = new Text({
    content: 'KEY: --',
    fontSize: 0.036,
    fontColor: new THREE.Color(0x7dd3fc),
  })
  const keypadReadout = new Block({
    gridColumn: { start: 1, span: 3 },
    padding: [0.015, 0.02],
    borderRadius: 0.014,
    backgroundColor: new THREE.Color(0x0f172a),
    justifyContent: JustifyContent.CENTER,
    alignItems: AlignItems.CENTER,
  })

  keypadReadout.add(keypadReadoutText)
  keypadCard.add(keypadReadout)

  for (let n = 1; n <= 9; n++) {
    const keyLabel = String(n)
    const { block } = createInteractiveButton({
      interaction,
      label: keyLabel,
      baseColor: 0x1e3a8a,
      hoverColor: 0x2563eb,
      activeColor: 0x38bdf8,
      fontSize: 0.038,
      onClick: () => {
        keypadReadoutText.set({ content: `KEY: 0${keyLabel}` })
      },
    })

    keypadCard.add(block)
  }

  // Row 3: Auto-placed status cards (cols 2, 3, 4)
  const applyPreset = (index: number): void => {
    presetIndex = index
    heroExpanded = false

    const preset = PRESETS[presetIndex]

    dashboard.set({
      gridTemplateColumns: preset.columns,
      columnGap: preset.columnGap,
      rowGap: preset.rowGap,
    })
    heroCard.set({ gridColumn: { start: 2, span: preset.heroSpan } })
    keypadCard.visible = true
    keypadCard.set({ gridColumn: 4, gridRow: 2 })
    statusText.set({ content: preset.name })
  }

  PRESETS.forEach((preset, idx) => {
    const { block } = createInteractiveButton({
      interaction,
      label: preset.name.split(' (')[0],
      baseColor: 0x1e293b,
      hoverColor: 0x334155,
      fontSize: 0.034,
      onClick: () => applyPreset(idx),
    })

    sidebar.add(block)
  })

  const gapBtn = createInteractiveButton({
    interaction,
    label: `Gap: ${GAP_STEPS[gapIndex]}m`,
    baseColor: 0x0f766e,
    hoverColor: 0x14b8a6,
    fontSize: 0.034,
    onClick: () => {
      gapIndex = (gapIndex + 1) % GAP_STEPS.length

      const nextGap = GAP_STEPS[gapIndex]

      dashboard.set({ columnGap: nextGap, rowGap: nextGap })
      gapBtn.labelText.set({ content: `Gap: ${nextGap}m` })
    },
  })

  sidebar.add(gapBtn.block)

  const expandBtn = createInteractiveButton({
    interaction,
    label: 'Hero Span: 2',
    baseColor: 0x6d28d9,
    hoverColor: 0x7c3aed,
    fontSize: 0.034,
    onClick: () => {
      heroExpanded = !heroExpanded

      if (heroExpanded) {
        heroCard.set({ gridColumn: { start: 2, span: 3 } })
        keypadCard.set({ gridColumn: 4, gridRow: 3 })
        expandBtn.labelText.set({ content: 'Hero Span: 3' })
      } else {
        heroCard.set({ gridColumn: { start: 2, span: 2 } })
        keypadCard.set({ gridColumn: 4, gridRow: 2 })
        expandBtn.labelText.set({ content: 'Hero Span: 2' })
      }
    },
  })

  sidebar.add(expandBtn.block)

  const statusA = new Block({
    padding: 0.03,
    borderRadius: 0.02,
    backgroundColor: new THREE.Color(0x065f46),
    justifyContent: JustifyContent.CENTER,
    alignItems: AlignItems.CENTER,
  }).add(new Text({ content: 'Auto-Placed\nRow 3 / Col 2', fontSize: 0.036 }))

  const statusB = new Block({
    padding: 0.03,
    borderRadius: 0.02,
    backgroundColor: new THREE.Color(0x9a3412),
    justifyContent: JustifyContent.CENTER,
    alignItems: AlignItems.CENTER,
  }).add(new Text({ content: 'Auto-Placed\nRow 3 / Col 3', fontSize: 0.036 }))

  const statusC = new Block({
    width: 0.34,
    height: 0.16,
    padding: 0.02,
    borderRadius: 0.02,
    justifySelf: JustifySelf.END,
    alignSelf: AlignSelf.END,
    backgroundColor: new THREE.Color(0x9d174d),
    justifyContent: JustifyContent.CENTER,
    alignItems: AlignItems.CENTER,
  }).add(
    new Text({
      content: 'justifySelf: end\nalignSelf: end',
      fontSize: 0.03,
    }),
  )

  dashboard.add(
    header,
    sidebar,
    heroCard,
    keypadCard,
    statusA,
    statusB,
    statusC,
  )

  let lastSecond = -1

  const updateTelemetry = (elapsed: number): void => {
    const sec = Math.floor(elapsed)

    if (sec === lastSecond) {
      return
    }

    lastSecond = sec

    const alt = (408 + Math.sin(elapsed * 0.4) * 1.4).toFixed(1)
    const bat = Math.max(82, 94 - (sec % 12))
    const sig = -42 - (sec % 5)

    kpiAlt.valueText.set({ content: `${alt} km` })
    kpiBat.valueText.set({ content: `${bat}%` })
    kpiSig.valueText.set({ content: `${sig} dBm` })
  }

  return { updateTelemetry }
}

function buildDistributionPlayground(params: {
  readonly scene: THREE.Scene
  readonly interaction: InteractionManager
}): void {
  const { scene, interaction } = params

  let justifyIdx = 0
  let alignIdx = 0
  let flowMode: 'row' | 'column' = GridAutoFlow.ROW

  const panel = new Block({
    display: Display.GRID,
    width: 1.12,
    padding: 0.05,
    rowGap: 0.035,
    borderRadius: 0.04,
    gridTemplateColumns: ['1fr'],
    gridTemplateRows: ['auto', 'auto', 0.72],
    backgroundColor: new THREE.Color(0x0f172a),
    backgroundOpacity: 0.94,
    borderWidth: 0.006,
    borderColor: new THREE.Color(0x334155),
    ...ROBOTO_FONT,
  })

  panel.position.set(1.25, 1.42, -1.75)
  panel.rotation.y = -0.34
  scene.add(panel)

  const title = new Block({
    padding: [0.02, 0.03],
    borderRadius: 0.018,
    backgroundColor: new THREE.Color(0x0284c7),
    justifyContent: JustifyContent.CENTER,
    alignItems: AlignItems.CENTER,
  }).add(new Text({ content: 'Track Distribution Playground', fontSize: 0.04 }))

  const controlsRow = new Block({
    display: Display.GRID,
    columnGap: 0.025,
    rowGap: 0.025,
    gridTemplateColumns: 2,
    gridAutoRows: 'auto',
    backgroundOpacity: 0,
  })

  const stage = new Block({
    display: Display.GRID,
    padding: 0.03,
    borderRadius: 0.022,
    gridTemplateColumns: [0.34, 0.34],
    gridTemplateRows: [0.22, 0.22],
    gridAutoFlow: flowMode,
    justifyContent: DISTRIBUTION_MODES[justifyIdx],
    alignContent: DISTRIBUTION_MODES[alignIdx],
    justifyItems: JustifyItems.STRETCH,
    backgroundColor: new THREE.Color(0x1e293b),
    borderWidth: 0.004,
    borderColor: new THREE.Color(0x475569),
  })

  const colors = [0x38bdf8, 0x34d399, 0xfbbf24, 0xf472b6]

  for (let i = 0; i < 4; i++) {
    stage.add(
      new Block({
        borderRadius: 0.016,
        backgroundColor: new THREE.Color(colors[i]),
        justifyContent: JustifyContent.CENTER,
        alignItems: AlignItems.CENTER,
      }).add(
        new Text({
          content: `Cell ${i + 1}`,
          fontSize: 0.038,
          fontColor: new THREE.Color(0x0f172a),
        }),
      ),
    )
  }

  const justifyBtn = createInteractiveButton({
    interaction,
    label: `justify: ${DISTRIBUTION_MODES[justifyIdx]}`,
    baseColor: 0x334155,
    hoverColor: 0x475569,
    fontSize: 0.028,
    onClick: () => {
      justifyIdx = (justifyIdx + 1) % DISTRIBUTION_MODES.length

      const mode = DISTRIBUTION_MODES[justifyIdx]

      stage.set({ justifyContent: mode })
      justifyBtn.labelText.set({ content: `justify: ${mode}` })
    },
  })

  const alignBtn = createInteractiveButton({
    interaction,
    label: `align: ${DISTRIBUTION_MODES[alignIdx]}`,
    baseColor: 0x334155,
    hoverColor: 0x475569,
    fontSize: 0.028,
    onClick: () => {
      alignIdx = (alignIdx + 1) % DISTRIBUTION_MODES.length

      const mode = DISTRIBUTION_MODES[alignIdx]

      stage.set({ alignContent: mode })
      alignBtn.labelText.set({ content: `align: ${mode}` })
    },
  })

  const flowBtn = createInteractiveButton({
    interaction,
    label: `gridAutoFlow: ${flowMode}`,
    baseColor: 0x4f46e5,
    hoverColor: 0x6366f1,
    fontSize: 0.03,
    onClick: () => {
      flowMode =
        flowMode === GridAutoFlow.ROW
          ? GridAutoFlow.COLUMN
          : GridAutoFlow.ROW
      stage.set({ gridAutoFlow: flowMode })
      flowBtn.labelText.set({ content: `gridAutoFlow: ${flowMode}` })
    },
  })

  flowBtn.block.set({ gridColumn: { start: 1, span: 2 } })
  controlsRow.add(justifyBtn.block, alignBtn.block, flowBtn.block)
  panel.add(title, controlsRow, stage)
}

function init(): void {
  const { scene, camera, renderer, start } = createDemoScene({
    backgroundColor: 0x0b1120,
    cameraPosition: [0, 1.55, 1.45],
    controlsTarget: [0.05, 1.42, -1.9],
  })

  const interaction = new InteractionManager({
    camera,
    domElement: renderer.domElement,
  })
  const { updateTelemetry } = buildMainDashboard({ scene, interaction })

  buildDistributionPlayground({ scene, interaction })

  let elapsed = 0

  start({
    beforeRender: (delta) => {
      elapsed += delta
      interaction.update()
      updateTelemetry(elapsed)
    },
  })
}
