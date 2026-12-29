# Layout & Styling

`three-vr-ui` combines a CSS Flexbox and 2D Grid 3D layout engine with GLSL shaders for rounded panels, borders, linear gradients, textured backgrounds, clipping, and MSDF text.

---

## 3D Flexbox Model

`Block` arranges child boxes (`Block` children) along a primary axis (`contentDirection`) and aligns them on the cross axis (`alignItems`).

```typescript
import { Block } from 'three-vr-ui'

const toolbar = new Block({
  width: 1.6,
  height: 0.25,
  padding: [0.03, 0.05],
  gap: 0.04,
  contentDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
})
```

### Layout Properties

| Property | Values | Default |
|---|---|---|
| `contentDirection` | `'column'`, `'column-reverse'`, `'row'`, `'row-reverse'` | `'column'` |
| `justifyContent` | `'start'`, `'center'`, `'end'`, `'space-between'`, `'space-around'`, `'space-evenly'` | `'start'` |
| `alignItems` | `'start'`, `'center'`, `'end'`, `'stretch'` | `'center'` |
| `alignSelf` | `'auto'`, `'start'`, `'center'`, `'end'`, `'stretch'` (per-child override) | `'auto'` |
| `flexWrap` | `'nowrap'`, `'wrap'`, `'wrap-reverse'` | `'nowrap'` |
| `flexGrow` / `flexShrink` | `number >= 0` (main-axis growth / compression weights; respect `min`/`max`) | `0` / `0` |
| `gap` | `number` (world units between consecutive child boxes and wrapped flex lines) | `0` |
| `width` / `height` | `number \| undefined` (auto-sizes from child boxes and inline content when omitted) | `undefined` |
| `minWidth` / `maxWidth` | `number \| undefined` (border-box width bounds; `minWidth` wins over `maxWidth`) | `undefined` |
| `minHeight` / `maxHeight` | `number \| undefined` (border-box height bounds; `minHeight` wins over `maxHeight`) | `undefined` |

> **Auto-Sizing (*Hug Content*) & Mixed Flow:** Omitting `width` and/or `height` lets a `Block` wrap its `Text` and `InlineBlock` children automatically (pair `maxWidth` with omitted `width`/`height` for tooltips that stay narrow for short text and wrap long text). Mixing `Block` and inline children in the same `Block` lays out contiguous inline runs alongside child boxes in insertion order without overlap.

### Per-Side Spacing (`padding` and `margin`)

Both `padding` and `margin` accept CSS-style `SpacingValue` inputs:

- **Single number:** `0.05` → all four sides equal
- **2-tuple `[vertical, horizontal]`:** `[0.04, 0.08]` → top/bottom `0.04`, left/right `0.08`
- **4-tuple `[top, right, bottom, left]`:** `[0.02, 0.08, 0.04, 0.12]`

```typescript
const card = new Block({
  padding: [0.04, 0.08, 0.06, 0.08],
  margin: [0.02, 0],
})
```

Use `resolveSpacing(value)` if you need `{ top, right, bottom, left }` in custom layout code.

---

## 2D Grid Layout (`display: 'grid'`)

Set `display: 'grid'` on any `Block` to arrange child boxes in a 2D grid with strongly-typed tracks, explicit placement/spans, independent gaps, and per-cell alignment.

```typescript
import { Block, Display, Text } from 'three-vr-ui'

const dashboard = new Block({
  display: Display.GRID,
  width: 1.8,
  padding: 0.06,
  columnGap: 0.04,
  rowGap: 0.04,
  gridTemplateColumns: [0.42, '1fr', { min: 0.36, max: '1fr' }],
  gridTemplateRows: [0.16, 0.28, 0.22],
})

const header = new Block({
  gridColumn: { start: 1, span: 3 },
  gridRow: 1,
})

const sidebar = new Block({
  gridColumn: 1,
  gridRow: { start: 2, span: 2 },
})

dashboard.add(header, sidebar)
```

### Grid Track & Placement Values

- **`gridTemplateColumns` / `gridTemplateRows`:**
  - `number` shorthand (e.g. `3` → 3 equal `'1fr'` tracks)
  - `GridTrackSize[]` array combining fixed meters (`0.4`), `'auto'`, proportional `'Nfr'` (`'1fr'`, `'2fr'`), and bounded `{ min, max }` (`{ min: 0.2, max: '1fr' }`).
- **`gridAutoColumns` / `gridAutoRows`:** Track size for implicitly created tracks (default `'auto'`).
- **`gridAutoFlow`:** `'row'` (default) or `'column'`.
- **`columnGap` / `rowGap`:** Independent axis gaps (each falls back to `gap` when omitted).
- **`gridColumn` / `gridRow` (child item):** 1-indexed `number` (e.g. `2`) or `{ start?, end?, span? }` object (e.g. `{ start: 1, span: 2 }`, `{ start: 2, end: 4 }`, `{ span: 2 }`).
- **Alignment:**
  - `justifyContent` / `alignContent` distribute the track grid within extra container space (`'start'`, `'center'`, `'end'`, `'space-between'`, `'space-around'`, `'space-evenly'`).
  - `justifyItems` / `alignItems` (and per-child `justifySelf` / `alignSelf`) align items inside their cell (`'start'`, `'center'`, `'end'`, `'stretch'`). In `display: 'grid'`, both `justifyItems` and unset `alignItems` default to `'stretch'`.

---

## Inline Flow & Typography

Inline children (`Text` and `InlineBlock`) flow horizontally inside their parent `Block` and wrap automatically to fit `innerWidth` (`width - padding.left - padding.right`).

### Mixing `Text` and `InlineBlock`

`InlineBlock` renders like a `Block` (supports `width`, `height`, `margin`, `verticalAlign` (`'top' | 'middle' | 'bottom' | 'baseline'`), `backgroundTexture`, `backgroundColor`, `borderRadius`, etc.) while participating in the inline text flow — ideal for inline icons, emojis, and status badges:

```typescript
import { Block, InlineBlock, Text } from 'three-vr-ui'

const banner = new Block({
  width: 1.5,
  padding: 0.05,
  textAlign: 'left',
  interLine: 0.04,
  fontFamily: 'Roboto',
  fontTexture: 'Roboto',
})

banner.add(
  new Text({ content: 'Status: ', fontSize: 0.06 }),
  new InlineBlock({
    width: 0.14,
    height: 0.14,
    backgroundTexture: badgeTexture,
    backgroundSize: 'contain',
  }),
  new Text({ content: ' Online', fontSize: 0.06 }),
)
```

### Text Wrapping & Alignment

- **`textAlign`:** `'left'`, `'center'` (default), `'right'`, `'justify'`, `'justify-left'`, `'justify-center'`, `'justify-right'`.
- **`whiteSpace`:** `'normal'`, `'pre-line'` (default), `'pre-wrap'`, `'pre'`, `'nowrap'`.
- **`breakOn`:** Characters eligible for line breaks (default `'- ,.:?!\n'`).
- **`interLine`:** Extra vertical distance between wrapped lines (default `0.01`).
- **`letterSpacing`:** Extra character spacing as a multiplier of `fontSize` (default `0`).
- **`fontKerning`:** `'normal'` (default) or `'none'`.
- **`fontSupersampling`:** Enables Rotated Grid Super Sampling (RGSS) for smoother MSDF edges at oblique angles (default `true`).
- **`bestFit`:** Automatically scales child text `fontSize` to fit the container height: `'none'` (default), `'shrink'`, `'grow'`, or `'auto'`.

---

## Overflow Clipping (`hiddenOverflow`)

Setting `hiddenOverflow: true` on a `Block` clips all child `Block`, `InlineBlock`, and `Text` nodes strictly against the parent's inner bounds (accounting for asymmetric `padding`).

```typescript
renderer.localClippingEnabled = true // Required by Three.js

const viewport = new Block({
  width: 0.8,
  height: 0.5,
  padding: [0.04, 0.06],
  hiddenOverflow: true,
})
```

Clipping planes are pre-allocated and pooled inside `ClippingController`, so animating scrolling content does not allocate new `THREE.Plane` instances per frame.

---

## Backgrounds, Gradients, Borders & Double-Sided Panels

### Solid, Gradient & Textured Backgrounds

- **`backgroundColor` & `backgroundOpacity`:** Solid color fill (`0x000000`, opacity `0.8` by default when no texture is set).
- **`backgroundGradient`:** CSS-style linear gradient using two `THREE.Color` stops and an angle in degrees (`0` = bottom→top, `90` = left→right, `180` = top→bottom; default `180`):

```typescript
const header = new Block({
  width: 1.2,
  height: 0.3,
  backgroundGradient: {
    colors: [new THREE.Color(0x1b2845), new THREE.Color(0x274060)],
    angle: 135,
  },
})

// Clear gradient back to solid backgroundColor:
header.set({ backgroundGradient: null })
```

- **`backgroundTexture` & `backgroundSize`:** Maps a `THREE.Texture` with `'cover'` (default), `'contain'`, or `'stretch'`. Textures with `NoColorSpace` (default from `TextureLoader`) and `SRGBColorSpace` both render with accurate sRGB color.

### Borders & Rounded Corners

- **`borderRadius`:** Single number or 4-corner tuple `[topLeft, topRight, bottomRight, bottomLeft]` in world units. Automatically clamped in the shader to `min(width, height) * 0.5` so pill shapes (`borderRadius: 999`) never distort.
- **`borderWidth`, `borderColor`, `borderOpacity`:** Inner border drawn inside the component bounds without shifting layout.

### Double-Sided Panels (`side`)

`side` accepts `THREE.FrontSide` (default), `THREE.BackSide`, or `THREE.DoubleSide` and is **inheritable**. Setting `side: THREE.DoubleSide` on a root `Block` makes the panel and all nested `Block`, `InlineBlock`, and `Text` children visible from behind:

```typescript
const floatingSign = new Block({
  width: 1.0,
  height: 0.4,
  side: THREE.DoubleSide,
})
```

---

## Coplanar Depth Layering (`offset`)

By default, **`DEFAULT_OFFSET` is `0`**. Child `Block`, `InlineBlock`, and `Text` nodes sit flush on their parent plane — eliminating text/background parallax when rotating the camera or moving your head in VR.

*Z-fighting* is prevented in WebGL automatically:
- Each UI tree level assigns hierarchical `renderOrder` (`frame = depth * 2`, `text = depth * 2 + 1`).
- Depth-layered `polygonOffset` pushes nested frames and text strictly in front of parent geometry and sibling `InlineBlock` frames.
- Text uses `depthWrite: false`, and fully transparent background fragments (`alpha < 0.01`) are discarded.

Use explicit `offset` only when you want **intentional 3D elevation** (for example, raised physical buttons that press downward on click):

```typescript
const button = new Block({
  width: 0.4,
  height: 0.15,
  offset: 0.035, // Floats 3.5 cm in front of its parent container
})
```

---

## Color Management (`Three.js r152+`)

Both GLSL shaders (`background.shaders.ts` and `msdf-text.shaders.ts`) include `#include <colorspace_fragment>`, closing the Linear-sRGB → sRGB pipeline used by Three.js `0.152+`. Colors passed via `new THREE.Color(hex)` match native Three.js materials (`MeshBasicMaterial`, `MeshStandardMaterial`) accurately.
