import { Object3D, type Plane, type Side, type Texture } from 'three'
import {
  BestFit,
  DEFAULT_MARGIN,
  DEFAULT_PADDING,
  DirtyFlag,
} from '../core/constants'
import { StateController } from '../core/state-controller'
import { StyleStore } from '../core/style-store'
import { TransitionController } from '../core/transition-controller'
import type {
  BackgroundGradient,
  ComponentStateDefinition,
  Disposable,
  FontAsset,
  FontSubscriber,
  NodeKindFlags,
  ResolvedSpacing,
  SpacingValue,
  StyleInput,
  StyleProperties,
  UpdatableNode,
} from '../core/types'
import { getDefaultUIContext, type UIContext } from '../core/ui-context'
import {
  writeResolvedSpacing,
  type MutableResolvedSpacing,
} from '../layout/spacing'
import type { BoxPosition } from '../layout/types'
import {
  ClippingController,
  type ClippingHostNode,
} from '../rendering/clipping-controller'
import { isSharedGeometry } from '../rendering/frame'

export interface UINodeOptions extends StyleInput {
  readonly context?: UIContext
}

export abstract class UINode
  extends Object3D
  implements UpdatableNode, FontSubscriber, ClippingHostNode, Disposable {
  readonly isUI = true
  readonly isBlock: boolean = false
  readonly isInlineBlock: boolean = false
  readonly isText: boolean = false
  readonly isBoxComponent: boolean = false
  readonly isInline: boolean = false

  readonly context: UIContext
  readonly styles: StyleStore
  readonly stateController: StateController
  readonly transitions: TransitionController
  readonly clipping: ClippingController

  autoLayout = true
  parentUI: UINode | null = null
  childrenUIs: UINode[] = []
  childrenBoxes: UINode[] = []
  childrenTexts: UINode[] = []
  childrenInlines: UINode[] = []
  childrenPos?: ReadonlyMap<number, BoxPosition>

  protected resolvedFontAsset: FontAsset | null = null
  protected resolvedFontTexture: Texture | null = null
  protected measuredWidth = 0
  protected measuredHeight = 0
  protected layoutWidth = 0
  protected layoutHeight = 0
  protected hasLayoutSize = false

  private readonly resolvedPaddingCache: MutableResolvedSpacing = {
    top: DEFAULT_PADDING,
    right: DEFAULT_PADDING,
    bottom: DEFAULT_PADDING,
    left: DEFAULT_PADDING,
  }

  private readonly resolvedMarginCache: MutableResolvedSpacing = {
    top: DEFAULT_MARGIN,
    right: DEFAULT_MARGIN,
    bottom: DEFAULT_MARGIN,
    left: DEFAULT_MARGIN,
  }

  private readonly onHierarchyChanged = (): void => {
    this.rebuildParentUI()
  }

  constructor(options?: UINodeOptions) {
    super()
    this.context = options?.context ?? getDefaultUIContext()
    this.styles = new StyleStore()
    this.stateController = new StateController()
    this.transitions = new TransitionController()
    this.clipping = new ClippingController()
    this.context.scheduler.register(this)

    this.addEventListener('added', this.onHierarchyChanged)
    this.addEventListener('removed', this.onHierarchyChanged)
  }

  get currentState(): string | undefined {
    return this.stateController.currentState
  }

  get states(): Readonly<Record<string, ComponentStateDefinition>> {
    return this.stateController.states
  }

  get padding(): SpacingValue {
    return this.styles.get('padding')
  }

  get margin(): SpacingValue {
    return this.styles.get('margin')
  }

  get gap(): number {
    return this.styles.get('gap')
  }

  get width(): number | undefined {
    return this.styles.getLocal('width')
  }

  get height(): number | undefined {
    return this.styles.getLocal('height')
  }

  get minWidth(): number | undefined {
    return this.styles.getLocal('minWidth')
  }

  get maxWidth(): number | undefined {
    return this.styles.getLocal('maxWidth')
  }

  get minHeight(): number | undefined {
    return this.styles.getLocal('minHeight')
  }

  get maxHeight(): number | undefined {
    return this.styles.getLocal('maxHeight')
  }

  get content(): string | undefined {
    return this.styles.getLocal('content')
  }

  set content(value: string | undefined) {
    this.styles.setLocal('content', value)
  }

  getWidth(): number {
    return this.styles.getLocal('width') ?? 0
  }

  getHeight(): number {
    return this.styles.getLocal('height') ?? 0
  }

  getMeasuredWidth(): number {
    if (this.hasLayoutSize) {
      return this.measuredWidth
    }

    return this.getWidth()
  }

  getMeasuredHeight(): number {
    if (this.hasLayoutSize) {
      return this.measuredHeight
    }

    return this.getHeight()
  }

  applyStretchedLayoutSize(
    width: number | undefined,
    height: number | undefined,
  ): void {
    if (width !== undefined) {
      this.layoutWidth = width
      this.hasLayoutSize = true
    }

    if (height !== undefined) {
      this.layoutHeight = height
      this.hasLayoutSize = true
    }
  }

  isLayoutBoundary(): boolean {
    if (!this.isBlock && !this.isInlineBlock) {
      return false
    }

    if (this.getFlexGrow() > 0 || this.getFlexShrink() > 0) {
      return false
    }

    return (
      this.styles.getLocal('width') !== undefined
      && this.styles.getLocal('height') !== undefined
    )
  }

  getLayoutBoundaryRoot(): UINode {
    if (!this.parentUI || this.isLayoutBoundary()) {
      return this
    }

    return this.parentUI.getLayoutBoundaryRoot()
  }

  getPadding(): SpacingValue {
    return this.styles.get('padding')
  }

  getResolvedPadding(): ResolvedSpacing {
    return this.resolvedPaddingCache
  }

  getResolvedMargin(): ResolvedSpacing {
    return this.resolvedMarginCache
  }

  getGap(): number {
    return this.styles.get('gap')
  }

  getHiddenOverflow(): boolean {
    return this.styles.get('hiddenOverflow')
  }

  getFontSize(): number {
    return this.styles.get('fontSize')
  }

  getFontKerning(): StyleProperties['fontKerning'] {
    return this.styles.get('fontKerning')
  }

  getLetterSpacing(): number {
    return this.styles.get('letterSpacing')
  }

  getInterLine(): number {
    return this.styles.get('interLine')
  }

  getBreakOn(): string {
    return this.styles.get('breakOn')
  }

  getWhiteSpace(): StyleProperties['whiteSpace'] {
    return this.styles.get('whiteSpace')
  }

  getTextAlign(): StyleProperties['textAlign'] {
    return this.styles.get('textAlign')
  }

  getTextType(): string {
    return this.styles.get('textType')
  }

  getJustifyContent(): StyleProperties['justifyContent'] {
    return this.styles.get('justifyContent')
  }

  getAlignItems(): StyleProperties['alignItems'] {
    return this.styles.get('alignItems')
  }

  getAlignSelf(): StyleProperties['alignSelf'] {
    return this.styles.get('alignSelf')
  }

  getContentDirection(): StyleProperties['contentDirection'] {
    return this.styles.get('contentDirection')
  }

  getFlexWrap(): StyleProperties['flexWrap'] {
    return this.styles.get('flexWrap')
  }

  getFlexGrow(): number {
    return this.styles.get('flexGrow')
  }

  getFlexShrink(): number {
    return this.styles.get('flexShrink')
  }

  getDisplay(): StyleProperties['display'] {
    return this.styles.get('display')
  }

  getGridTemplateColumns(): StyleProperties['gridTemplateColumns'] {
    return this.styles.get('gridTemplateColumns')
  }

  getGridTemplateRows(): StyleProperties['gridTemplateRows'] {
    return this.styles.get('gridTemplateRows')
  }

  getGridAutoColumns(): StyleProperties['gridAutoColumns'] {
    return this.styles.get('gridAutoColumns')
  }

  getGridAutoRows(): StyleProperties['gridAutoRows'] {
    return this.styles.get('gridAutoRows')
  }

  getGridAutoFlow(): StyleProperties['gridAutoFlow'] {
    return this.styles.get('gridAutoFlow')
  }

  getColumnGap(): StyleProperties['columnGap'] {
    return this.styles.get('columnGap')
  }

  getRowGap(): StyleProperties['rowGap'] {
    return this.styles.get('rowGap')
  }

  getJustifyItems(): StyleProperties['justifyItems'] {
    return this.styles.get('justifyItems')
  }

  getAlignContent(): StyleProperties['alignContent'] {
    return this.styles.get('alignContent')
  }

  getGridColumn(): StyleProperties['gridColumn'] {
    return this.styles.get('gridColumn')
  }

  getGridRow(): StyleProperties['gridRow'] {
    return this.styles.get('gridRow')
  }

  getJustifySelf(): StyleProperties['justifySelf'] {
    return this.styles.get('justifySelf')
  }

  getVerticalAlign(): StyleProperties['verticalAlign'] {
    return this.styles.get('verticalAlign')
  }

  getBestFit(): StyleProperties['bestFit'] {
    return this.styles.get('bestFit')
  }

  getOffset(): number {
    return this.styles.get('offset')
  }

  getSide(): Side {
    return this.styles.get('side')
  }

  getBackgroundGradient(): BackgroundGradient | null {
    return this.styles.get('backgroundGradient')
  }

  getFontAsset(): FontAsset | null {
    if (this.resolvedFontAsset) {
      return this.resolvedFontAsset
    }

    if (this.parentUI) {
      return this.parentUI.getFontAsset()
    }

    return null
  }

  getFontTexture(): Texture | null {
    if (this.resolvedFontTexture) {
      return this.resolvedFontTexture
    }

    if (this.parentUI) {
      return this.parentUI.getFontTexture()
    }

    return null
  }

  getHighestParent(): UINode {
    if (!this.parentUI) {
      return this
    }

    return this.parentUI.getHighestParent()
  }

  getParentsNumber(depth = 0): number {
    if (this.parentUI) {
      return this.parentUI.getParentsNumber(depth + 1)
    }

    return depth
  }

  getLocalClippingPlanes(): readonly Plane[] {
    return this.clipping.updateLocalPlanes(this)
  }

  getClippingPlanes(): Plane[] {
    return this.clipping.collectPlanes(this)
  }

  onFontFamilyLoaded(asset: FontAsset): void {
    this.resolvedFontAsset = asset
    this.styles.setLocal('fontFamily', asset)
    this.requestUpdate(DirtyFlag.All)
    this.getLayoutBoundaryRoot().requestUpdate(DirtyFlag.Layout)
  }

  onFontTextureLoaded(texture: Texture): void {
    this.resolvedFontTexture = texture
    this.styles.setLocal('fontTexture', texture)
    this.requestUpdate(DirtyFlag.Visual)
  }

  set(options?: StyleInput): void {
    if (!options) {
      return
    }

    const nodeKind: NodeKindFlags = {
      isBlock: this.isBlock,
      isInlineBlock: this.isInlineBlock,
      isText: this.isText,
    }
    const result = this.styles.apply({ input: options, nodeKind })

    if (!result.hasChanges) {
      return
    }

    if (options.padding !== undefined) {
      writeResolvedSpacing(
        this.styles.get('padding'),
        this.resolvedPaddingCache,
      )
    }

    if (options.margin !== undefined) {
      writeResolvedSpacing(
        this.styles.get('margin'),
        this.resolvedMarginCache,
      )
    }

    if (result.fontFamilyChanged && options.fontFamily) {
      this.context.fonts.setFontFamily(this, options.fontFamily)
    }

    if (result.fontTextureChanged && options.fontTexture) {
      this.context.fonts.setFontTexture(this, options.fontTexture)
    }

    if (this.parentUI && this.parentUI.getBestFit() !== BestFit.NONE) {
      this.parentUI.requestUpdate(DirtyFlag.Parse | DirtyFlag.Layout)
    }

    if (result.dirtyFlags !== DirtyFlag.None) {
      this.requestUpdate(result.dirtyFlags)
    }

    if (result.affectsOuterBox) {
      const target = this.parentUI ?? this

      target.getLayoutBoundaryRoot().requestUpdate(DirtyFlag.Layout)
    } else if (result.propagateLayoutToRoot) {
      this.getLayoutBoundaryRoot().requestUpdate(DirtyFlag.Layout)
    }
  }

  setupState(definition: ComponentStateDefinition): void {
    this.stateController.setupState(definition)
  }

  hasState(stateName: string): boolean {
    return this.stateController.hasState(stateName)
  }

  setState(stateName: string): void {
    const transition = this.stateController.transitionTo(stateName)

    if (!transition.changed) {
      return
    }

    if (transition.onSet) {
      transition.onSet()
    }

    if (!transition.attributes) {
      return
    }

    if (transition.transition && transition.transition.duration > 0) {
      const immediate = this.transitions.start({
        styles: this.styles,
        attributes: transition.attributes,
        transition: transition.transition,
      })

      if (immediate) {
        this.set(immediate)
      }

      if (this.transitions.hasActive) {
        this.context.scheduler.registerActiveTransition(this)
      }

      return
    }

    this.transitions.cancel()
    this.context.scheduler.unregisterActiveTransition(this)
    this.set(transition.attributes)
  }

  stepTransitions(deltaSeconds: number): boolean {
    const result = this.transitions.step(deltaSeconds)

    if (result.hasValues) {
      this.set(result.values)
      this.requestUpdate(DirtyFlag.Visual)
    }

    return result.hasActive
  }

  requestUpdate(flags: number): void {
    this.context.scheduler.requestUpdate({ node: this, flags })
  }

  update(
    updateParsing = false,
    updateLayout = false,
    updateInner = false,
  ): void {
    let flags: number = DirtyFlag.None

    if (updateParsing) {
      flags |= DirtyFlag.Parse
    }

    if (updateLayout) {
      flags |= DirtyFlag.Layout
    }

    if (updateInner) {
      flags |= DirtyFlag.Visual
    }

    this.requestUpdate(flags)
  }

  override add(...objects: Object3D[]): this {
    const result = super.add(...objects)
    const addedUINodes: UINode[] = []

    for (const obj of objects) {
      if (obj instanceof UINode) {
        addedUINodes.push(obj)
      }
    }

    if (addedUINodes.length === 0) {
      return result
    }

    this.rebuildChildrenLists()

    for (const child of addedUINodes) {
      child.requestUpdate(DirtyFlag.All)
    }

    if (this.getBestFit() !== BestFit.NONE) {
      this.requestUpdate(DirtyFlag.Parse | DirtyFlag.Layout)
    }

    this.getLayoutBoundaryRoot().requestUpdate(DirtyFlag.Layout)

    return result
  }

  override remove(...objects: Object3D[]): this {
    let hasRemovedUINode = false

    for (const obj of objects) {
      if (obj instanceof UINode) {
        hasRemovedUINode = true
        break
      }
    }

    const result = super.remove(...objects)

    if (!hasRemovedUINode) {
      return result
    }

    this.rebuildChildrenLists()

    if (this.getBestFit() !== BestFit.NONE) {
      this.requestUpdate(DirtyFlag.Parse | DirtyFlag.Layout)
    }

    this.getLayoutBoundaryRoot().requestUpdate(DirtyFlag.Layout)

    return result
  }

  measureLayout(): void {}

  protected applyPositionFromParent(): void {
    const targetPos = this.parentUI?.childrenPos?.get(this.id)

    if (targetPos) {
      this.position.x = targetPos.x
      this.position.y = targetPos.y
    }
  }

  abstract parseParams(): void
  abstract updateLayout(): void
  abstract updateInner(): void

  onAfterUpdate(): void {}

  dispose(): void {
    this.traverse((obj) => {
      if (obj instanceof UINode) {
        obj.transitions.cancel()
        obj.context.scheduler.unregister(obj)
        obj.context.fonts.unregister(obj.id)
        obj.stateController.clear()
      }

      const disposableObj = obj as {
        material?: { dispose?: () => void }
        geometry?: { dispose?: () => void }
      }

      if (disposableObj.material?.dispose) {
        disposableObj.material.dispose()
      }

      if (
        disposableObj.geometry?.dispose
        && !isSharedGeometry(disposableObj.geometry)
      ) {
        disposableObj.geometry.dispose()
      }
    })
  }

  override clear(): this {
    this.dispose()

    return this
  }

  private rebuildParentUI(): void {
    if (this.parent instanceof UINode) {
      this.parentUI = this.parent
      this.styles.setParent(this.parent.styles)
    } else {
      this.parentUI = null
      this.styles.setParent(null)
    }

    this.hasLayoutSize = false
    this.layoutWidth = this.measuredWidth
    this.layoutHeight = this.measuredHeight
  }

  protected onChildrenListsRebuilt(): void {}

  private rebuildChildrenLists(): void {
    this.childrenUIs = []
    this.childrenBoxes = []
    this.childrenTexts = []
    this.childrenInlines = []

    for (const child of this.children) {
      if (!(child instanceof UINode)) {
        continue
      }

      this.childrenUIs.push(child)

      if (child.isBoxComponent) {
        this.childrenBoxes.push(child)
      }

      if (child.isText) {
        this.childrenTexts.push(child)
      }

      if (child.isInline) {
        this.childrenInlines.push(child)
      }
    }

    this.onChildrenListsRebuilt()
  }
}
