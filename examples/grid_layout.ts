import * as THREE from 'three'
import {
  AlignContent,
  AlignSelf,
  Block,
  Display,
  GridAutoFlow,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  Text,
  type AlignSelfValue,
  type JustifySelfValue,
} from 'three-vr-ui'
import { createDemoScene } from './utils/createDemoScene.ts'
import { ROBOTO_FONT } from './utils/fonts.ts'

interface AlignmentSample {
  readonly label: string
  readonly justifySelf: JustifySelfValue
  readonly alignSelf: AlignSelfValue
  readonly color: number
  readonly fixedSize: boolean
}

const ALIGNMENT_SAMPLES: readonly AlignmentSample[] = [
  {
    label: 'start / start',
    justifySelf: JustifySelf.START,
    alignSelf: AlignSelf.START,
    color: 0xf43f5e,
    fixedSize: true,
  },
  {
    label: 'center / center',
    justifySelf: JustifySelf.CENTER,
    alignSelf: AlignSelf.CENTER,
    color: 0x38bdf8,
    fixedSize: true,
  },
  {
    label: 'end / end',
    justifySelf: JustifySelf.END,
    alignSelf: AlignSelf.END,
    color: 0x34d399,
    fixedSize: true,
  },
  {
    label: 'stretch / stretch',
    justifySelf: JustifySelf.STRETCH,
    alignSelf: AlignSelf.STRETCH,
    color: 0xa855f7,
    fixedSize: false,
  },
]

window.addEventListener('load', init)

function makeCard(params: {
  readonly title: string
  readonly subtitle: string
  readonly color: number
  readonly gridColumn?: { start?: number; end?: number; span?: number } | number
  readonly gridRow?: { start?: number; end?: number; span?: number } | number
}): Block {
  const card = new Block({
    padding: 0.04,
    gap: 0.015,
    borderRadius: 0.02,
    contentDirection: 'column',
    justifyContent: JustifyContent.CENTER,
    alignItems: 'center',
    backgroundColor: new THREE.Color(params.color),
    backgroundOpacity: 0.92,
    gridColumn: params.gridColumn,
    gridRow: params.gridRow,
  })

  card.add(
    new Text({ content: params.title, fontSize: 0.052 }),
    new Text({
      content: params.subtitle,
      fontSize: 0.036,
      fontColor: new THREE.Color(0xe2e8f0),
    }),
  )

  return card
}

function makeDashboardGridPanel(scene: THREE.Scene): void {
  const panel = new Block({
    display: Display.GRID,
    width: 1.75,
    padding: 0.06,
    columnGap: 0.04,
    rowGap: 0.04,
    borderRadius: 0.04,
    gridTemplateColumns: [0.42, '1fr', { min: 0.36, max: '1fr' }],
    gridTemplateRows: [0.16, 0.28, 0.22],
    backgroundColor: new THREE.Color(0x0f172a),
    backgroundOpacity: 0.92,
    ...ROBOTO_FONT,
  })

  panel.position.set(-0.95, 1.45, -1.65)
  panel.rotation.y = 0.2
  scene.add(panel)

  panel.add(
    makeCard({
      title: 'VR Telemetry Dashboard (display: "grid")',
      subtitle: 'gridColumn: { start: 1, span: 3 }',
      color: 0x0284c7,
      gridColumn: { start: 1, span: 3 },
      gridRow: 1,
    }),
    makeCard({
      title: 'Sidebar',
      subtitle: '0.42m\nrowSpan: 2',
      color: 0x334155,
      gridColumn: 1,
      gridRow: { start: 2, span: 2 },
    }),
    makeCard({
      title: 'Primary Viewport',
      subtitle: '1fr + minmax(0.36, 1fr)\ncolSpan: 2',
      color: 0x1e3a8a,
      gridColumn: { start: 2, span: 2 },
      gridRow: 2,
    }),
    makeCard({
      title: '90 FPS',
      subtitle: 'Frame Time',
      color: 0x059669,
    }),
    makeCard({
      title: 'Zero Alloc',
      subtitle: 'Layout Engine',
      color: 0x7c3aed,
    }),
  )
}

function makeAlignmentGridPanel(scene: THREE.Scene): void {
  const panel = new Block({
    display: Display.GRID,
    width: 1.5,
    height: 0.86,
    padding: 0.06,
    columnGap: 0.05,
    rowGap: 0.05,
    borderRadius: 0.04,
    gridTemplateColumns: 2,
    gridTemplateRows: [0.14, 0.26, 0.26],
    gridAutoFlow: GridAutoFlow.ROW,
    justifyContent: JustifyContent.SPACE_BETWEEN,
    alignContent: AlignContent.SPACE_BETWEEN,
    justifyItems: JustifyItems.CENTER,
    backgroundColor: new THREE.Color(0x0f172a),
    backgroundOpacity: 0.92,
    ...ROBOTO_FONT,
  })

  panel.position.set(0.95, 1.45, -1.65)
  panel.rotation.y = -0.2
  scene.add(panel)

  const header = new Block({
    padding: 0.03,
    borderRadius: 0.02,
    justifyContent: JustifyContent.CENTER,
    alignItems: 'center',
    backgroundColor: new THREE.Color(0x0284c7),
    gridColumn: { start: 1, span: 2 },
    justifySelf: JustifySelf.STRETCH,
  })

  header.add(new Text({ content: 'Cell Alignment & Self Overrides', fontSize: 0.05 }))
  panel.add(header)

  for (const sample of ALIGNMENT_SAMPLES) {
    const cell = new Block({
      width: sample.fixedSize ? 0.42 : undefined,
      height: sample.fixedSize ? 0.14 : undefined,
      padding: 0.02,
      borderRadius: 0.02,
      justifyContent: JustifyContent.CENTER,
      alignItems: 'center',
      justifySelf: sample.justifySelf,
      alignSelf: sample.alignSelf,
      backgroundColor: new THREE.Color(sample.color),
      backgroundOpacity: 0.92,
    })

    cell.add(new Text({ content: sample.label, fontSize: 0.038 }))
    panel.add(cell)
  }
}

function init(): void {
  const { scene, start } = createDemoScene({
    cameraPosition: [0, 1.6, 1.4],
    controlsTarget: [0, 1.45, -1.65],
  })

  makeDashboardGridPanel(scene)
  makeAlignmentGridPanel(scene)

  start()
}
