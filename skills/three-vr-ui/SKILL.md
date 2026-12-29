---
name: three-vr-ui
description: "Build 3D, VR, and WebXR user interfaces in Three.js with three-vr-ui (Block, InlineBlock, Text, FontLibrary, InteractionManager, GazePointer, GazeReticle, Keyboard). Always follow the current three-vr-ui architecture."
---

# three-vr-ui Skill

Use this guide whenever writing code against **`three-vr-ui`** (requires `three >= 0.160.0`). Always follow the library's current modular architecture rather than legacy `three-mesh-ui` `6.x` patterns.

## Architecture Principles to Follow

- Components extend `THREE.Object3D` and implement `Disposable` (`Block`, `InlineBlock`, `Text`).
- Layout, parse, and visual updates are separated by `DirtyFlag` and flushed via `update()` (or `context.update()`).
- Use `createUIContext()` when isolating multiple scenes or tests.
- Keep interaction composable: `InteractionManager` handles raycasting, occluders, states, and callbacks; `GazePointer` and `GazeReticle` compose on top of `InteractionManager.updateFromRay(...)`.
- Import `Keyboard` from `three-vr-ui/keyboard` to preserve tree-shaking.
- Never dispose shared `Frame` geometry or caller-owned objects (`reticleMesh`, `camera`, `InteractionManager`).

## 1. Quick Setup (Panel + MSDF Font)

```typescript
import * as THREE from 'three'
import { Block, FontLibrary, Text, update } from 'three-vr-ui'

await FontLibrary.loadFont({
  name: 'Roboto',
  jsonUrl: './assets/Roboto-msdf.json',
  textureUrl: './assets/Roboto-msdf.png',
})

const panel = new Block({
  width: 1.2,
  height: 0.6,
  padding: [0.06, 0.1],
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: 0.06,
  backgroundColor: new THREE.Color(0x0f172a),
  fontFamily: 'Roboto',
  fontTexture: 'Roboto',
})

panel.add(new Text({ content: 'Hello three-vr-ui', fontSize: 0.08 }))
panel.position.set(0, 1.4, -1.6)
scene.add(panel)

renderer.setAnimationLoop(() => {
  update()
  renderer.render(scene, camera)
})
```

## 2. Interactive Buttons & Transitions

```typescript
import * as THREE from 'three'
import { Block, Easings, InteractionManager, Text } from 'three-vr-ui'

const interaction = new InteractionManager({
  camera,
  domElement: renderer.domElement,
  occluders: [roomMesh],
})

const button = new Block({
  width: 0.4,
  height: 0.14,
  justifyContent: 'center',
  borderRadius: 0.04,
})

button.add(new Text({ content: 'Click me', fontSize: 0.045 }))

button.setupState({
  state: 'idle',
  attributes: { backgroundColor: new THREE.Color(0x334155) },
  transition: { duration: 0.15, easing: Easings.easeOutCubic },
})
button.setupState({
  state: 'hovered',
  attributes: { backgroundColor: new THREE.Color(0x475569) },
  transition: { duration: 0.15, easing: Easings.easeOutCubic },
})
button.setupState({
  state: 'selected',
  attributes: { backgroundColor: new THREE.Color(0x0f172a) },
  transition: { duration: 0.08, easing: Easings.easeOutQuad },
})
button.setState('idle')

interaction.add(button, {
  onClick: () => console.log('Clicked!'),
})

// In render loop:
// Desktop: interaction.update()
// WebXR controller: interaction.updateFromRay(controllerRay, isSelecting)
```

## 3. Gaze Pointer & Reticle (Cardboard / Dwell / WebXR)

```typescript
import { GazePointer, InteractionManager, update } from 'three-vr-ui'

const interaction = new InteractionManager({ camera })
const gaze = new GazePointer({
  camera,
  interaction,
  domElement: renderer.domElement, // Capacitive button / touch taps
  dwellTime: 1.5, // Optional auto-click in seconds
  reticle: {
    color: 0xffffff,
    hoverColor: 0x38bdf8,
    hoverScale: 1.25, // Subtle enlargement on hover (1 disables)
    radius: 0.015,
    distance: 2,
  },
})

if (gaze.reticle) {
  scene.add(gaze.reticle)
}

// Optional WebXR viewer/screen-touch session:
// gaze.setXRSession(renderer.xr.getSession())
// Custom mesh mode: pass { reticleMesh: mySpriteOrMesh, hoverScale: 1.2 }
// Headless mode: pass reticle: false

renderer.setAnimationLoop(() => {
  update()
  gaze.update()
  renderer.render(scene, camera)
})
```

## 4. 2D Grid Layout (`display: 'grid'`)

```typescript
import { Block, Display, Text } from 'three-vr-ui'

const dashboard = new Block({
  display: Display.GRID,
  width: 1.6,
  padding: 0.05,
  columnGap: 0.04,
  rowGap: 0.04,
  gridTemplateColumns: [0.4, '1fr', { min: 0.3, max: '1fr' }],
  gridAutoRows: 0.24,
})

dashboard.add(
  new Block({ gridColumn: { start: 1, span: 3 } }).add(
    new Text({ content: 'Header' }),
  ),
  new Block({ gridColumn: 1, gridRow: { start: 2, span: 2 } }).add(
    new Text({ content: 'Sidebar' }),
  ),
  new Block().add(new Text({ content: 'Tile A' })),
  new Block().add(new Text({ content: 'Tile B' })),
)
```

## 5. Virtual Keyboard (Tree-Shakeable Subpath)

```typescript
import { Keyboard } from 'three-vr-ui/keyboard'

const keyboard = new Keyboard({
  language: 'eng',
  fontFamily: 'Roboto',
  fontTexture: 'Roboto',
})

scene.add(keyboard)
```

## Common Mistakes to Avoid

| Mistake | Correct `three-vr-ui` Pattern |
| --- | --- |
| Forgetting to call `update()` in the render loop | Always call `update()` from `three-vr-ui` each frame |
| Rendering `Text` without registering a font | Call `FontLibrary.addFont()` or `FontLibrary.loadFont()` |
| Writing manual `THREE.Raycaster` / DOM listeners | Use `InteractionManager` (and `GazePointer` for gaze/dwell) |
| Importing `Keyboard` from the main entry when optimizing bundle | Import `Keyboard` from `three-vr-ui/keyboard` |
| Forgetting cleanup on unmount/scene teardown | Call `.dispose()` on nodes, `InteractionManager`, and `GazePointer` |
| Wrapping every `Text` in a fixed-size `Block` | Omit `width`/`height` for hug-content auto-sizing, use `minWidth`/`maxWidth`/`minHeight`/`maxHeight` for tooltips, `flexGrow`/`flexShrink`/`alignSelf`/`flexWrap` for adaptive grids, `verticalAlign`+`margin` on `InlineBlock`, and mix `Text` + `Block` directly |
| Mixing legacy `three-mesh-ui` `6.x` APIs | Follow `three-vr-ui` types in `build/types/three-vr-ui.d.ts` |
