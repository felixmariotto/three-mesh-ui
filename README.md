# three-vr-ui

Minimalist TypeScript library for building 3D and WebXR user interfaces on top of [three.js](https://threejs.org). Every UI component extends `THREE.Object3D`, so panels, buttons, text, and keyboards integrate directly into any Three.js scene.

> **three-vr-ui** is an actively maintained TypeScript + Vite fork of [felixmariotto/three-mesh-ui](https://github.com/felixmariotto/three-mesh-ui), modernized for `three >= 0.160.0` (including `r152+` sRGB color management), zero-GC rendering, coplanar depth layering, and built-in Desktop/WebXR interaction.

---

## Highlights

- **Zero runtime dependencies** (only `three >= 0.160.0` as a peer dependency).
- **Pure ES Modules** with strict TypeScript declarations (`.d.ts`) and a tree-shakeable `three-vr-ui/keyboard` subpath export.
- **3D Flexbox & 2D Grid Layout:** Two-pass $O(N)$ layout engine supporting both Flexbox (`contentDirection`, `justifyContent`, `alignItems`, `alignSelf`, `flexWrap`, `flexGrow`/`flexShrink`) and 2D Grid (`display: 'grid'`, typed fixed/`auto`/`fr`/`minmax` tracks, `gridColumn`/`gridRow` placement & spans, `rowGap`/`columnGap`, `justifyItems`/`justifySelf`/`alignContent`), plus `min`/`max` constraints, intrinsic auto-sizing (*Hug Content*), per-side `padding`/`margin` tuples, and `InlineBlock` (`verticalAlign`, `margin`).
- **Coplanar Depth Layering (`DEFAULT_OFFSET = 0`):** Zero text/background parallax and no *z-fighting* via depth-layered `polygonOffset` and hierarchical `renderOrder`.
- **GPU & GC Optimizations:** Shared singleton `Frame` geometry, single-pass `TypedArray` MSDF text generation, and in-place `Mesh`/`BufferAttribute` reuse for dynamic text.
- **Three.js `r152+` Color Management:** Accurate sRGB output (`#include <colorspace_fragment>`) for colors, gradients, borders, and textures.
- **Interaction & Smooth Transitions:** Optional `InteractionManager` (desktop pointer/touch + WebXR `updateFromRay`, 3D occluders, callbacks) and opt-in visual transitions with `Easings`.
- **Async Font Loading:** Promise-based `FontLibrary.loadFont()` with in-flight deduplication and retry-safe error handling.
- **Isolated `UIContext`:** Run multiple independent scenes or tests without global state leaks.

---

## Quick Start

### Installation

```bash
pnpm add three-vr-ui three
# or
npm install three-vr-ui three
```

> Requires **Node.js `>= 20.0.0`** and **`three >= 0.160.0`**.

### Minimal Scene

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
  backgroundGradient: {
    colors: [new THREE.Color(0x1b2845), new THREE.Color(0x274060)],
    angle: 135,
  },
  fontFamily: 'Roboto',
  fontTexture: 'Roboto',
})

panel.add(
  new Text({
    content: 'Hello three-vr-ui',
    fontSize: 0.08,
  }),
)

panel.position.set(0, 1.4, -1.6)
scene.add(panel)

renderer.setAnimationLoop(() => {
  update()
  renderer.render(scene, camera)
})
```

### Browser Import Map

```html
<script type="importmap">
  {
    "imports": {
      "three": "https://unpkg.com/three@0.187.0/build/three.module.js",
      "three/examples/jsm/": "https://unpkg.com/three@0.187.0/examples/jsm/",
      "three-vr-ui": "./build/three-vr-ui.js",
      "three-vr-ui/keyboard": "./build/keyboard.js"
    }
  }
</script>
```

---

## Documentation

| Guide | Description |
| --- | --- |
| [Documentation Index](./docs/index.md) | Overview and reading paths for `three-vr-ui` |
| [Getting Started](./docs/getting-started.md) | Installation, first 3D panel, MSDF fonts, and render loop |
| [Layout & Styling](./docs/layout-and-styling.md) | 3D Flexbox, 2D Grid (`display: 'grid'`), `gap`/`rowGap`/`columnGap`, spacing tuples, inline flow, clipping, gradients, `side`, coplanar layering, and sRGB color |
| [Interactivity & States](./docs/interactivity-and-states.md) | Component states, `Easings` transitions, `InteractionManager` (Desktop/WebXR), and `Keyboard` |
| [Analog VR Demos](./docs/analog-vr-demos.md) | Reusable Cardboard / mobile stereo rig (barrel distortion, gyroscope, dwell/tap gaze, calibration) and `analog_vr_showcase` |
| [Architecture & Extensibility](./docs/architecture-and-extensibility.md) | `UIContext`, `DirtyFlag` scheduler, GPU/GC design, custom `TextRenderer`, and custom `KeymapRegistry` |
| [API Reference](./docs/api-reference.md) | Complete reference of exports, classes, methods, style properties, defaults, and types |
| [Migrating from `three-mesh-ui`](./docs/migrating-from-three-mesh-ui.md) | Upgrading from `three-mesh-ui` `6.x` to `three-vr-ui` `0.1.0` |

---

## For AI Agents

This package ships agent-ready documentation directly inside the repo and npm tarball:

- [`llms.txt`](./llms.txt) — Concise package overview, API rules, and absolute GitHub doc links.
- [`skills/three-vr-ui/SKILL.md`](./skills/three-vr-ui/SKILL.md) — Canonical recipes and pitfalls following the current `three-vr-ui` architecture.

---

## Development

```bash
pnpm install        # Install dependencies
pnpm dev            # Start Vite dev server (HTTPS) with all 29 interactive examples
pnpm test           # Run Vitest unit and integration test suite
pnpm test:watch     # Run Vitest in watch mode
pnpm typecheck      # Run strict TypeScript check (tsc --noEmit)
pnpm lint           # Verify ESLint 9 + @stylistic code style
pnpm lint:fix       # Auto-fix code style issues
pnpm build          # Build ESM library (build/) + .d.ts declarations (build/types/)
pnpm build-site     # Build static examples site (dist/)
pnpm preview        # Preview the built examples site
```

---

## Reporting Bugs & Feature Requests

Found a layout issue, rendering glitch, or have an idea for a new feature? Please open an issue on [GitHub Issues](https://github.com/maochoa31415/three-vr-ui/issues).

When reporting a bug, including the following helps us diagnose and fix it quickly:

- **`three-vr-ui` and `three` versions** (plus Node.js version if it is a build/type issue).
- **Environment:** Browser / OS, or WebXR headset / mobile device.
- **Minimal reproduction:** The smallest `Block`/`Text` configuration that reproduces the issue (or the name of an example demo).
- **Expected vs. actual behavior:** A brief description and, for visual/layout bugs, a screenshot.

---

## License

MIT — originally created by Felix Mariotto ([three-mesh-ui](https://github.com/felixmariotto/three-mesh-ui)), continued and modernized in this fork.
