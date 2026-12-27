# Architecture & Extensibility

`three-vr-ui` is structured in strict TypeScript (`strict: true`) with clean boundaries between layout math, state management, WebGL rendering, and interaction.

---

## Layered Module Overview

| Directory | Responsibility |
|---|---|
| `src/core/` | `UIContext`, `UpdateScheduler` (`DirtyFlag`), `PROPERTY_REGISTRY`, `StyleStore` (inheritance cascade), `StateController`, `TransitionController` + `Easings`, `FontRegistry` (sync & async `loadFont`), shared constants and types |
| `src/layout/` | Pure TypeScript layout strategies (`block-layout`, `inline-layout`, `spacing`, `text-align`, `whitespace`, `bestFit`) with zero `Object3D` or DOM coupling |
| `src/rendering/` | `MaterialController` (sRGB color management, `side`, `backgroundGradient`, depth-layered `polygonOffset`), GLSL shaders, pooled `ClippingController`, shared-geometry `Frame`, and `TextRendererRegistry` (`MSDFTextRenderer`) |
| `src/interaction/` | Optional `InteractionManager` for desktop pointer/touch and WebXR raycasting, occluders, and callbacks |
| `src/components/` | `UINode` base class (`THREE.Object3D` + `Disposable`), `Block`, `InlineBlock`, and `Text` |
| `src/keyboard/` | `Keyboard`, `KeymapRegistry`, and per-language keymaps (`src/keyboard/keymaps/`) |

---

## Isolated `UIContext`

For multi-scene applications, micro-frontends, or isolated unit tests, create an explicit `UIContext` instead of sharing the default global context:

```typescript
import { Block, createUIContext, Text } from 'three-vr-ui'

const ui = createUIContext()

await ui.fonts.loadFont({
  name: 'Roboto',
  jsonUrl: './assets/Roboto-msdf.json',
  textureUrl: './assets/Roboto-msdf.png',
})

const panel = new Block({
  context: ui,
  width: 1.2,
  height: 0.5,
  fontFamily: 'Roboto',
  fontTexture: 'Roboto',
})

panel.add(new Text({ context: ui, content: 'Isolated UI' }))

// Advance scheduler and transitions for this context only
ui.update()

// Teardown
panel.dispose()
ui.fonts.dispose()
```

---

## Update Pipeline & VR Performance (90/120 FPS)

Every style property in `PROPERTY_REGISTRY` declares a `DirtyFlag` bitmask:

- **`DirtyFlag.Parse` (`1`):** Re-measures glyphs or `InlineBlock` boxes.
- **`DirtyFlag.Layout` (`2`):** Recomputes flex box positions, wrapping, and bounds.
- **`DirtyFlag.Visual` (`4`):** Updates shader uniforms, material properties, or `position.z` only.
- **`DirtyFlag.None` (`0`):** No rebuild queued (e.g. `hiddenOverflow` updates dynamically during render via `ClippingController`).

### Two-Pass $O(N)$ Layout Pipeline & Layout Boundaries

When `DirtyFlag.Layout` is flushed by `UpdateScheduler`, layout runs in two linear passes without intermediate per-frame allocations (pooling `FlexLine` ranges and freeze-loop buffers):

1. **Bottom-Up Measure (`measureLayout()`):** Computes and caches each node's intrinsic/clamped size (`measuredWidth`, `measuredHeight`) from leaves to root.
2. **Top-Down Arrange (`updateLayout()`):** Resolves `flexGrow`/`flexShrink`, `flexWrap`, `justifyContent`, `alignItems`/`alignSelf` (`stretch`), and inline wrapping from root to leaves.

- **Layout Boundaries (`isLayoutBoundary()`):** A `Block` or `InlineBlock` with explicit local `width` and `height` (and `flexGrow === 0 && flexShrink === 0`) acts as a layout boundary. Internal mutations inside a boundary stop propagating at that node instead of re-laying out ancestor trees, while properties marked `affectsOuterBox` (such as `margin`, `width`, `height`, `min`/`max`, `flexGrow`, `flexShrink`, `alignSelf`, `verticalAlign`) still notify the parent.
- **Visual Fast-Path:** Purely `DirtyFlag.Visual` updates bypass layout traversal altogether in $O(K)$ time (proportional only to the dirty nodes).

### Performance Rules for Smooth XR Frame Rates

1. **Animate `Visual` properties only:** colors, opacities, `borderRadius`, `borderWidth`, `backgroundGradient`, `offset`, and `side` never trigger layout or glyph rebuilds.
2. **Use fixed-size Layout Boundaries for dynamic panels:** giving a container explicit `width` and `height` isolates internal text or child updates from the rest of the UI hierarchy.
3. **Reuse dynamic `Text` nodes:** calling `text.set({ content: newString })` updates existing GPU buffers in-place, and layout passes that leave glyph positions unchanged skip `MSDFTextRenderer.updateMesh()` completely via zero-allocation snapshot comparison.

---

## GPU & GC Optimizations

### Shared `Frame` Geometry

All `Block` and `InlineBlock` `Frame` meshes share a single lazily created `PlaneGeometry(1, 1)` (`getSharedFrameGeometry()`), marked with `userData.isSharedGeometry = true`. Dimensions are applied via `frame.scale.set(width, height, 1)`.

- Calling `node.dispose()` disposes the node's own material while **never** disposing the shared `Frame` geometry.
- Call `disposeSharedFrameGeometry()` only during full application shutdown or test teardown.

### Single-Pass `MSDFTextRenderer` & In-Place Buffer Reuse

`MSDFTextRenderer` builds geometry directly into flat `TypedArray` buffers (`position`, `uv`, `index`) without per-character `PlaneGeometry` objects or `mergeGeometries`:

- Omits whitespace and missing glyphs (zero degenerate triangles).
- Omits unused `normal` attributes (MSDF shader is unlit).
- Automatically switches from `Uint16Array` to `Uint32Array` when exceeding 65,535 vertices.
- When `Text` content updates:
  - Within existing capacity (`visibleCount <= capacity`): overwrites `position`/`uv` in-place, sets `drawRange`, and computes exact `boundingBox` / `boundingSphere` over active vertices (**zero JS allocations**).
  - When growing beyond capacity: doubles buffer capacity on the existing `BufferGeometry` without recreating the `Mesh`.
  - On empty strings: sets `drawRange` to `0` while keeping the `Mesh` warm.

---

## Extensibility

### Custom `TextRenderer`

Register custom text renderers (e.g. bitmap fonts, SDF variants, or 3D extruded text) on any `UIContext`:

```typescript
import { BufferGeometry, Mesh } from 'three'
import {
  Block,
  createUIContext,
  Text,
  type BuildTextMeshParams,
  type GlyphDimensions,
  type KerningLookupParams,
  type MeasureGlyphParams,
  type TextRenderer,
  type UpdateTextMeshParams,
} from 'three-vr-ui'

class CustomTextRenderer implements TextRenderer {
  readonly type = 'CUSTOM'

  measureGlyph(params: MeasureGlyphParams): GlyphDimensions {
    return {
      width: params.fontSize * 0.6,
      height: params.fontSize,
      anchor: 0,
      xadvance: params.fontSize * 0.6,
      xoffset: 0,
    }
  }

  getKerning(_params: KerningLookupParams): number {
    return 0
  }

  buildMesh(params: BuildTextMeshParams): Mesh {
    return new Mesh(new BufferGeometry(), params.material)
  }

  // Optional: return true to update mesh buffers in-place
  updateMesh(_params: UpdateTextMeshParams): boolean {
    return false
  }
}

const ui = createUIContext()

ui.textRenderers.register(new CustomTextRenderer())

const panel = new Block({
  context: ui,
  width: 1,
  height: 0.4,
  textType: 'CUSTOM',
  fontFamily: './assets/Roboto-msdf.json',
})

panel.add(new Text({ context: ui, content: 'Custom renderer!' }))
ui.update()
```

### Custom Keyboard Keymaps

Register additional language layouts on `KeymapRegistry`:

```typescript
import { getDefaultKeymapRegistry, Keyboard } from 'three-vr-ui/keyboard'

const registry = getDefaultKeymapRegistry()

registry.register({
  name: 'custom-numpad',
  aliases: ['numpad'],
  layout: [
    [
      [
        { width: 0.33, chars: [{ lowerCase: '7' }] },
        { width: 0.33, chars: [{ lowerCase: '8' }] },
        { width: 0.33, chars: [{ lowerCase: '9' }] },
      ],
    ],
  ],
})

const numpad = new Keyboard({
  language: 'custom-numpad',
  fontFamily: 'Roboto',
  fontTexture: 'Roboto',
})
```
