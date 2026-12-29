# API Reference

Complete reference for **`three-vr-ui`** (`v0.2.1`) and **`three-vr-ui/keyboard`**.

---

## Top-Level Functions & Facades

| Export | Signature | Description |
| --- | --- | --- |
| `update` | `(deltaSeconds?: number) => void` | Steps active transitions and flushes pending updates on the default `UIContext` |
| `createUIContext` | `() => UIContext` | Creates an isolated `UIContext` with its own scheduler, font registry, and text renderer registry |
| `getDefaultUIContext` | `() => UIContext` | Returns the shared default `UIContext` |
| `resolveSpacing` | `(value: SpacingValue) => ResolvedSpacing` | Normalizes a scalar, 2-tuple, or 4-tuple into `{ top, right, bottom, left }` |
| `getSharedFrameGeometry` | `() => PlaneGeometry` | Returns the singleton shared `PlaneGeometry(1, 1)` used by `Frame` |
| `isSharedGeometry` | `(geometry: unknown) => boolean` | Returns `true` if a geometry is marked `userData.isSharedGeometry` |
| `disposeSharedFrameGeometry` | `() => void` | Disposes and resets the shared `Frame` geometry |
| `createFontAsset` | `(params: AddFontParams) => FontAsset` | Builds a `FontAsset` with `O(1)` glyph and kerning maps |
| `getDefaultKeymapRegistry` | `() => KeymapRegistry` | Returns the default `KeymapRegistry` (also exported from `three-vr-ui/keyboard`) |

### `FontLibrary`

Convenience facade over the default `UIContext`'s `FontRegistry`:

- `FontLibrary.addFont(name, json, texture?) => FontAsset`
- `FontLibrary.loadFont({ name?, jsonUrl, textureUrl? }) => Promise<FontAsset>`
- `FontLibrary.hasFont(name) => boolean`
- `FontLibrary.getFont(name) => FontAsset | undefined`
- `FontLibrary.setFontFamily(subscriber, fontFamily) => void`
- `FontLibrary.setFontTexture(subscriber, textureOrUrl) => void`
- `FontLibrary.getFontOf(subscriber) => FontRecord | undefined`
- `FontLibrary.dispose() => void`

---

## Components

All components extend **`UINode`** (which extends `THREE.Object3D` and implements `Disposable`).

### `UINode`

| Member | Description |
| --- | --- |
| `isUI`, `isBlock`, `isInlineBlock`, `isText`, `isBoxComponent`, `isInline` | Runtime node classification flags |
| `context` | Owning `UIContext` |
| `styles` | Local `StyleStore` with parent inheritance cascade |
| `stateController` / `transitions` / `clipping` | Node controllers |
| `currentState` | Active state name (`string \| undefined`) |
| `states` | Read-only record of registered `ComponentStateDefinition`s |
| `set(options?: StyleInput)` | Applies style/layout properties and queues minimal `DirtyFlag` updates |
| `setupState(definition: ComponentStateDefinition)` | Registers a named state with optional `attributes`, `onSet`, and `transition` |
| `hasState(stateName: string)` | Returns `true` if the state exists |
| `setState(stateName: string)` | Transitions to a registered state |
| `update(parse?, layout?, visual?)` | Manually schedules update flags |
| `onAfterUpdate()` | Optional lifecycle hook called after an update pass |
| `dispose()` | Unregisters from scheduler/fonts, cancels transitions, disposes owned resources (preserving shared `Frame` geometry) |
| `getResolvedPadding()` / `getResolvedMargin()` / `getGap()` / `getSide()` / `getBackgroundGradient()` | Resolved style getters |
| `minWidth` / `maxWidth` / `minHeight` / `maxHeight` | Local border-box size constraint getters (`number \| undefined`) |
| `getFlexGrow()` / `getFlexShrink()` / `getAlignSelf()` / `getFlexWrap()` / `getVerticalAlign()` | Advanced Flexbox and `InlineBlock` alignment getters |
| `getDisplay()` / `getGridTemplateColumns()` / `getGridTemplateRows()` / `getGridAutoColumns()` / `getGridAutoRows()` / `getGridAutoFlow()` / `getColumnGap()` / `getRowGap()` / `getJustifyItems()` / `getAlignContent()` / `getGridColumn()` / `getGridRow()` / `getJustifySelf()` | 2D Grid Layout container and item getters |

### `Block`

- Constructor: `new Block(options?: BlockOptions)`
- Key properties: `size` (`Vector2`), `frame` (`Frame`), `materials` (`MaterialController`), `childrenPos` (`Map<number, BoxPosition>`), `lines` (`InlineLinesResult | undefined`).
- Methods: `getWidth()`, `getHeight()`, `getInnerWidth()`, `getInnerHeight()`.

### `InlineBlock`

- Extends `Block` with `isBlock = false`, `isInlineBlock = true`, `isInline = true`, `isBoxComponent = false`.
- Constructor: `new InlineBlock(options?: InlineBlockOptions)`

### `Text`

- Constructor: `new Text(options?: TextOptions)` (`TextOptions` adds `content?: string`).
- Properties: `inlines`, `fitFontSize`, `textContent` (`Mesh | null`), `materials`.

### `Keyboard` (`three-vr-ui/keyboard`)

- Constructor: `new Keyboard(options?: KeyboardOptions, registry?: KeymapRegistry)`
- `KeyboardOptions`: extends `BlockOptions` with `language?`, `backspaceTexture?`, `shiftTexture?`, `enterTexture?`.
- Properties: `keys` (`KeyboardKeyBlock[]`), `panels` (`KeyboardPanelBlock[]`), `currentPanel`, `isLowerCase`, `charsetCount`.
- Methods: `setNextPanel()`, `setNextCharset()`, `toggleCase()`.

---

## `InteractionManager`

```typescript
new InteractionManager(options?: InteractionManagerOptions)
```

| Option | Type | Description |
| --- | --- | --- |
| `camera` | `Camera` | Required for desktop `update()` raycasting |
| `domElement` | `HTMLElement` | Attaches pointer listeners (`pointermove`, `pointerdown`, `pointerup`, `pointerleave`) |
| `stateNames` | `{ idle?, hovered?, selected? }` | Overrides default state names |
| `occluders` | `readonly Object3D[]` | 3D objects that block UI behind them |

Methods:

- `add(node, callbacks?) => this` (`onHover`, `onLeave`, `onSelectStart`, `onSelectEnd`, `onClick`)
- `remove(node) => this` / `clear() => void`
- `addOccluder(object) => this` / `removeOccluder(object) => this`
- `setCamera(camera) => this`
- `update() => InteractionHit | null` (desktop pointer/touch)
- `updateFromRay(ray, isSelecting) => InteractionHit | null` (WebXR / custom ray)
- `attachDomListeners()` / `detachDomListeners()`
- `dispose()`

---

## `GazePointer` & `GazeReticle`

Composable center-gaze pointer with optional dwell-time auto-click and a customizable 3D reticle.

```typescript
new GazePointer(options: GazePointerOptions)
new GazeReticle(options?: GazeReticleOptions)
```

### `GazePointerOptions`

| Option | Type | Description |
| --- | --- | --- |
| `camera` | `Camera` | Camera used to compute the center-screen gaze ray and billboard the reticle |
| `interaction` | `InteractionManager` | Target manager driven via `updateFromRay(ray, isSelecting)` |
| `domElement` | `HTMLElement` | Optional element for `pointerdown`/`pointerup`/`pointercancel`/`pointerleave` (Cardboard/touch) |
| `xrSession` | `GazeXRSessionLike` | Optional WebXR session for `selectstart`/`selectend` |
| `dwellTime` | `number` | Optional dwell duration in seconds (`<= 0` or `undefined` disables dwell) |
| `reticle` | `GazeReticleOptions \| false` | Reticle configuration, or `false` for headless mode |
| `enabled` | `boolean` | Initial enabled state (default `true`) |

### `GazeReticleOptions`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `ColorRepresentation` | `0xffffff` | Base dot color when idle |
| `hoverColor` | `ColorRepresentation` | `0x38bdf8` | Dot color when hovering a target |
| `progressColor` | `ColorRepresentation` | `hoverColor` | Dwell progress ring color |
| `radius` | `number` | `0.015` | Base radius of the built-in dot |
| `hoverScale` | `number` | `1.25` | Scale multiplier when hovering (`1` disables scaling) |
| `distance` | `number` | `2` | Default reticle distance when nothing is hit |
| `surfaceOffset` | `number` | `0.01` | Offset pulled toward the camera from a hit point |
| `renderOrder` | `number` | `999` | `renderOrder` for built-in dot and ring meshes |
| `reticleMesh` | `Object3D` | `undefined` | Custom mesh/sprite (textures, custom geometry); never disposed by `GazeReticle` |
| `visible` | `boolean` | `true` | Initial visibility |

### `GazePointer` Methods & Properties

- `reticle: GazeReticle | null` (`null` in headless mode)
- `dwellProgress: number` (`0..1`)
- `enabled: boolean` / `isSelecting: boolean`
- `update(deltaSeconds?: number) => InteractionHit | null`
- `setSelecting(isSelecting) => this` / `trigger() => void`
- `setCamera(camera) => this` / `setEnabled(enabled) => this` / `setDwellTime(seconds) => this`
- `setXRSession(session | null) => this`
- `attachDomListeners()` / `detachDomListeners()`
- `dispose()`

### `GazeReticle` Methods & Properties

- `extends THREE.Group implements Disposable`
- `usesCustomMesh: boolean`
- `setColor(color) => this` / `setHoverColor(color) => this` / `setProgressColor(color) => this`
- `setHoverScale(scale) => this` / `setDistance(distance) => this`
- `updateVisual(ray, camera, hit, isHovered, dwellProgress) => void`
- `dispose()`

---

## Master Style Properties (`PROPERTY_REGISTRY`)

| Property | Type | Default | Inheritable | DirtyFlag |
| --- | --- | --- | --- | --- |
| `width` | `number \| undefined` | `undefined` | No | `Layout` |
| `height` | `number \| undefined` | `undefined` | No | `Layout` |
| `minWidth` | `number \| undefined` | `undefined` | No | `Layout` |
| `maxWidth` | `number \| undefined` | `undefined` | No | `Layout` |
| `minHeight` | `number \| undefined` | `undefined` | No | `Layout` |
| `maxHeight` | `number \| undefined` | `undefined` | No | `Layout` |
| `padding` | `SpacingValue` | `0` | No | `Layout` |
| `margin` | `SpacingValue` | `0` | No | `Layout` (+ `Parse` on `InlineBlock`) |
| `gap` | `number` | `0` | No | `Layout` |
| `columnGap` | `number \| undefined` | `undefined` (falls back to `gap`) | No | `Layout` |
| `rowGap` | `number \| undefined` | `undefined` (falls back to `gap`) | No | `Layout` |
| `display` | `DisplayValue` (`'flex' \| 'grid'`) | `'flex'` | No | `Layout` |
| `gridTemplateColumns` | `GridTemplateValue \| undefined` | `undefined` | No | `Layout` |
| `gridTemplateRows` | `GridTemplateValue \| undefined` | `undefined` | No | `Layout` |
| `gridAutoColumns` | `GridTrackSize` | `'auto'` | No | `Layout` |
| `gridAutoRows` | `GridTrackSize` | `'auto'` | No | `Layout` |
| `gridAutoFlow` | `GridAutoFlowValue` (`'row' \| 'column'`) | `'row'` | No | `Layout` |
| `justifyItems` | `JustifyItemsValue` | `'stretch'` | No | `Layout` |
| `alignContent` | `AlignContentValue` | `'start'` | No | `Layout` |
| `gridColumn` | `GridPlacementValue \| undefined` | `undefined` | No | `Layout` |
| `gridRow` | `GridPlacementValue \| undefined` | `undefined` | No | `Layout` |
| `justifySelf` | `JustifySelfValue` | `'auto'` | No | `Layout` |
| `content` | `string \| undefined` | `undefined` | No | `Layout` (+ `Parse` on `Text`) |
| `fontFamily` | `string \| FontJson \| FontAsset \| null` | `null` | Yes | `None` (async load) |
| `fontTexture` | `string \| Texture \| null` | `null` | Yes | `None` (async load) |
| `fontSize` | `number` | `0.05` | Yes | `Layout` (+ `Parse` on `Text`) |
| `fontColor` | `Color` | `0xffffff` | Yes | `Visual` |
| `fontOpacity` | `number` | `1` | Yes | `Visual` |
| `fontKerning` | `'normal' \| 'none'` | `'normal'` | Yes | `Layout` (+ `Parse` on `Text`) |
| `fontSupersampling` | `boolean` | `true` | Yes | `Visual` |
| `letterSpacing` | `number` | `0` | Yes | `Layout` |
| `interLine` | `number` | `0.01` | Yes | `Layout` |
| `breakOn` | `string` | `'- ,.:?!\n'` | Yes | `Layout` (+ `Parse` on `Text`) |
| `whiteSpace` | `WhitespaceValue` | `'pre-line'` | Yes | `Layout` (+ `Parse` on `Text`) |
| `textAlign` | `TextAlignValue` | `'center'` | Yes | `Layout` |
| `textType` | `string` | `'MSDF'` | Yes | `Layout` |
| `justifyContent` | `JustifyContentValue` | `'start'` | No | `Layout` |
| `alignItems` | `AlignItemsValue` | `'center'` | No | `Layout` |
| `alignSelf` | `AlignSelfValue` | `'auto'` | No | `Layout` |
| `contentDirection` | `ContentDirectionValue` | `'column'` | No | `Layout` |
| `flexWrap` | `FlexWrapValue` | `'nowrap'` | No | `Layout` |
| `flexGrow` | `number` | `0` | No | `Layout` |
| `flexShrink` | `number` | `0` | No | `Layout` |
| `verticalAlign` | `VerticalAlignValue` | `'top'` | No | `Layout` (+ `Parse` on `InlineBlock`) |
| `backgroundColor` | `Color` | `0x000000` | No | `Visual` |
| `backgroundOpacity` | `number` | `0.8` | No | `Visual` |
| `backgroundTexture` | `Texture \| null` | `null` | No | `Visual` |
| `backgroundSize` | `'stretch' \| 'contain' \| 'cover'` | `'cover'` | No | `Visual` |
| `backgroundGradient` | `BackgroundGradient \| null` | `null` | No | `Visual` |
| `side` | `THREE.Side` | `FrontSide` | Yes | `Visual` |
| `borderRadius` | `number \| BorderRadiusTuple` | `0.01` | No | `Visual` |
| `borderWidth` | `number` | `0` | No | `Visual` |
| `borderColor` | `Color` | `0x000000` | No | `Visual` |
| `borderOpacity` | `number` | `1` | No | `Visual` |
| `hiddenOverflow` | `boolean` | `false` | No | `None` |
| `bestFit` | `'none' \| 'shrink' \| 'grow' \| 'auto'` | `'none'` | No | `None` (`Parse + Layout` on `Block`) |
| `offset` | `number` | `0` | No | `Visual` |

---

## Exported Constants & Namespaces

- **Layout:** `Display`, `GridAutoFlow`, `JustifyItems`, `JustifySelf`, `AlignContent`, `ContentDirection`, `JustifyContent`, `AlignItems`, `AlignSelf`, `FlexWrap`, `VerticalAlign`, `TextAlign`, `Whitespace`
- **Styling & Core:** `BackgroundSize`, `BestFit`, `DirtyFlag`, `Easings`, `FontKerning`, `TextType`, `PROPERTY_REGISTRY`
- **Namespaces:** `ThreeVRUI` (default export) and `ThreeMeshUI` (compatibility alias)

## Key Exported Types

`AlignContentValue`, `AlignItemsValue`, `AlignSelfValue`, `BackgroundGradient`, `BackgroundSizeValue`, `BestFitValue`, `BlockOptions`, `BorderRadiusTuple`, `BorderRadiusValue`, `BuildTextMeshParams`, `ComponentStateDefinition`, `ContentDirectionValue`, `DisplayValue`, `Disposable`, `EasingFunction`, `FlexWrapValue`, `FontAsset`, `FontJson`, `FontRegistryOptions`, `GazePointerOptions`, `GazeReticleOptions`, `GazeXRSessionLike`, `GridAutoFlowValue`, `GridFrTrack`, `GridMinMaxTrack`, `GridPlacement`, `GridPlacementValue`, `GridTemplateValue`, `GridTrackSize`, `InlineBlockOptions`, `InteractionEvent`, `InteractionHit`, `InteractionManagerOptions`, `InteractionStateNames`, `InteractiveTargetCallbacks`, `JustifyContentValue`, `JustifyItemsValue`, `JustifySelfValue`, `KeyboardKeyBlock`, `KeyboardOptions`, `KeyboardPanelBlock`, `KeymapDefinition`, `LoadFontParams`, `ResolvedSpacing`, `SpacingTuple2`, `SpacingTuple4`, `SpacingValue`, `StyleInput`, `StyleProperties`, `TextAlignValue`, `TextOptions`, `TextRenderer`, `TransitionConfig`, `UINodeOptions`, `UpdateTextMeshParams`, `VerticalAlignValue`, `WhitespaceValue`.
