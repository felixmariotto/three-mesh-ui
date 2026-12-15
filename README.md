# three-mesh-ui

<a href="https://three-mesh-ui.herokuapp.com/#interactive_button">
  <img alt="buttons example" src="https://felixmariotto.s3.eu-west-3.amazonaws.com/three-mesh-ui-teasers/buttons_opti.gif" width="45%">
</a>

<a href="https://three-mesh-ui.herokuapp.com/#hidden_overflow">
  <img alt="hidden overflow example" src="https://felixmariotto.s3.eu-west-3.amazonaws.com/three-mesh-ui-teasers/hidden_overflow_opti.gif" width="45%">
</a>

<a href="https://three-mesh-ui.herokuapp.com/#nested_blocks">
  <img alt="nested layout example" src="https://felixmariotto.s3.eu-west-3.amazonaws.com/three-mesh-ui-teasers/nested_layout_opti.gif" width="45%">
</a>

<a href="https://three-mesh-ui.herokuapp.com/#keyboard">
  <img alt="keyboard example" src="https://felixmariotto.s3.eu-west-3.amazonaws.com/three-mesh-ui-teasers/keyboard_opti.gif" width="45%">
</a>

## What is it?

**three-mesh-ui** is a minimalist TypeScript library for building 3D and WebXR user interfaces on top of [three.js](https://threejs.org). Every UI component extends `THREE.Object3D`, so it integrates directly into any Three.js scene.

It has **no runtime dependencies** other than `three` (`>= 0.160.0`) as a peer dependency, ships as pure **ES Modules** with generated TypeScript declarations (`.d.ts`), and is powered by **Vite** and **Vitest**.

## Why?

In standard Three.js web apps, user interfaces are typically built with HTML/CSS. In immersive VR/AR (WebXR), DOM overlays are not rendered inside the 3D headset view — **three-mesh-ui** provides flexbox-inspired 3D layout, MSDF text rendering, rounded borders, overflow clipping, interactive states, and a virtual keyboard directly in WebGL.

---

## Quick Start

### Installation

```bash
pnpm add three-mesh-ui three
# or
npm install three-mesh-ui three
```

> Requires Node.js `>= 20.0.0` and `three >= 0.160.0` as a peer dependency.

### Import (ESM / TypeScript)

```typescript
import ThreeMeshUI, { Block, Text, update } from 'three-mesh-ui'
```

The virtual keyboard and its language keymaps are also available as a tree-shakeable subpath export:

```typescript
import { Keyboard, KeymapRegistry } from 'three-mesh-ui/keyboard'
```

### Browser Import Map

```html
<script type="importmap">
  {
    "imports": {
      "three": "https://unpkg.com/three@0.187.0/build/three.module.js",
      "three/examples/jsm/": "https://unpkg.com/three@0.187.0/examples/jsm/",
      "three-mesh-ui": "./build/three-mesh-ui.js"
    }
  }
</script>

<script type="module">
  import * as THREE from 'three'
  import ThreeMeshUI from 'three-mesh-ui'

  // Your scene code here
</script>
```

---

## Font Files

To render MSDF text, provide a font JSON metrics file and its corresponding MSDF atlas texture. You can start with `Roboto-msdf.json` and `Roboto-msdf.png` from `examples/assets/`, or generate your own MSDF fonts.

---

## Basic Usage

```typescript
import ThreeMeshUI, { Block, Text } from 'three-mesh-ui'

const container = new Block({
  width: 1.2,
  height: 0.7,
  padding: 0.2,
  fontFamily: './assets/Roboto-msdf.json',
  fontTexture: './assets/Roboto-msdf.png',
})

const text = new Text({
  content: 'Some text to be displayed',
})

container.add(text)

// scene is a THREE.Scene
scene.add(container)

// Call inside your render loop
ThreeMeshUI.update()
```

### Isolated Contexts & Custom Renderers

For multi-scene applications or isolated tests, create an explicit `UIContext` instead of relying on the default shared context:

```typescript
import { Block, createUIContext, Text } from 'three-mesh-ui'

const ui = createUIContext()

const panel = new Block({
  context: ui,
  width: 1.2,
  height: 0.5,
})

panel.add(new Text({ context: ui, content: 'Isolated UI' }))
ui.update()

// Release geometries, materials, scheduler entries, and font records
panel.dispose()
```

---

## Architecture

The codebase is written in strict TypeScript (`strict: true`) and organized into decoupled layers:

- `src/core/`: `UIContext`, `UpdateScheduler` (`DirtyFlag` bitmasks), `PropertyRegistry`, `StyleStore` (inheritance cascade), `StateController`, `FontRegistry` (`FontAsset` cache with `O(1)` glyph lookup), and global constants/types.
- `src/layout/`: Pure TypeScript layout strategies (`block-layout`, `inline-layout`, `text-align`, `whitespace`, `bestFit`) with zero `Object3D` or DOM coupling.
- `src/rendering/`: Three.js `MaterialController`, GLSL shaders, pooled `ClippingController`, `Frame`, and extensible `TextRendererRegistry` (`MSDFTextRenderer`).
- `src/components/`: `UINode` base class (`Object3D` + `Disposable`), `Block`, `InlineBlock`, and `Text`.
- `src/keyboard/`: Modular `Keyboard` component, `KeymapRegistry`, and per-language keymap modules (`src/keyboard/keymaps/`).

---

## Development

```bash
pnpm install        # Install dependencies
pnpm dev            # Start Vite dev server with all 23 interactive examples
pnpm test           # Run Vitest unit & integration test suite
pnpm test:watch     # Run Vitest in watch mode
pnpm typecheck      # Run strict TypeScript check (tsc --noEmit)
pnpm lint           # Verify ESLint 9 + @stylistic code style
pnpm lint:fix       # Auto-fix code style issues
pnpm build          # Build ESM library (build/) + .d.ts declarations (build/types/)
pnpm build-site     # Build static examples site (dist/)
pnpm preview        # Preview the built examples site
```

See [GEMINI.md](./GEMINI.md) for the project's Code Style rules.
