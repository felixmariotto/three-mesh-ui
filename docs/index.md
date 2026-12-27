# `three-vr-ui` Documentation

Welcome to the documentation for **`three-vr-ui`** (`v0.2.1`), a minimalist TypeScript + Vite library for building 3D and WebXR user interfaces in [three.js](https://threejs.org).

## Guides

| Guide | When to read |
| --- | --- |
| [Getting Started](./getting-started.md) | Installing `three-vr-ui`, creating your first panel, loading or generating MSDF fonts |
| [Layout & Styling](./layout-and-styling.md) | Flexbox 3D positioning, `gap`, per-side `padding`/`margin`, `InlineBlock`, clipping, gradients, `side`, coplanar layers, and color management |
| [Interactivity & States](./interactivity-and-states.md) | States, smooth `Easings` transitions, `InteractionManager` (Desktop + WebXR), and virtual `Keyboard` |
| [Analog VR Demos](./analog-vr-demos.md) | Reusable Cardboard / mobile stereo rig (`StereoBarrelRenderer`, `HeadTracker`, `MobileVRSession`, `CalibrationPanel`) and `analog_vr_showcase` |
| [Architecture & Extensibility](./architecture-and-extensibility.md) | `UIContext`, `UpdateScheduler` / `DirtyFlag`, 90/120 FPS VR tuning, GPU/GC buffer reuse, custom `TextRenderer`, and custom keymaps |
| [API Reference](./api-reference.md) | Full reference of classes, functions, style properties, defaults, inheritance, and exported types |
| [Migrating from `three-mesh-ui`](./migrating-from-three-mesh-ui.md) | Breaking changes, behavioral fixes, and drop-in upgrades from `three-mesh-ui` `6.x` |

---

## Core Components

`three-vr-ui` provides four primary components, all extending `UINode` (and therefore `THREE.Object3D`):

- **`Block`**: Flexbox container and visual box supporting backgrounds, gradients, textures, borders, rounded corners, and overflow clipping.
- **`InlineBlock`**: Behaves like a `Block` visually, but flows inline alongside `Text` nodes (ideal for icons, badges, and emojis).
- **`Text`**: MSDF text renderer supporting wrapping, alignment, justification, kerning, letter spacing, RGSS supersampling, and in-place buffer reuse.
- **`Keyboard`** (`three-vr-ui/keyboard`): Multi-panel virtual keyboard built from `Block`, `InlineBlock`, and `Text` with pluggable language keymaps.

## Runtime Requirements

- **Node.js:** `>= 20.0.0`
- **Peer dependency:** `three >= 0.160.0` (tested against `three@0.187.0`)
- **Module format:** Pure ES Modules (`"type": "module"`) with generated TypeScript declarations (`.d.ts`)

## Back to Package Overview

- [README](../README.md)
