import { Object3D, type Plane, type Texture } from 'three'
import { BestFit, DirtyFlag } from '../core/constants'
import { StateController } from '../core/state-controller'
import { StyleStore } from '../core/style-store'
import type {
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
import { resolveSpacing } from '../layout/spacing'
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
  readonly clipping: ClippingController

  autoLayout = true
  parentUI: UINode | null = null
  childrenUIs: UINode[] = []
  childrenBoxes: UINode[] = []
  childrenTexts: UINode[] = []
  childrenInlines: UINode[] = []

  protected resolvedFontAsset: FontAsset | null = null
  protected resolvedFontTexture: Texture | null = null

  private readonly onHierarchyChanged = (): void => {
    this.rebuildParentUI()
  }

  constructor(options?: UINodeOptions) {
    super()
    this.context = options?.context ?? getDefaultUIContext()
    this.styles = new StyleStore()
    this.stateController = new StateController()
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

  getPadding(): SpacingValue {
    return this.styles.get('padding')
  }

  getResolvedPadding(): ResolvedSpacing {
    return resolveSpacing(this.styles.get('padding'))
  }

  getResolvedMargin(): ResolvedSpacing {
    return resolveSpacing(this.styles.get('margin'))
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

  getContentDirection(): StyleProperties['contentDirection'] {
    return this.styles.get('contentDirection')
  }

  getBestFit(): StyleProperties['bestFit'] {
    return this.styles.get('bestFit')
  }

  getOffset(): number {
    return this.styles.get('offset')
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
    this.getHighestParent().requestUpdate(DirtyFlag.Layout)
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

    if (result.propagateLayoutToRoot) {
      this.getHighestParent().requestUpdate(DirtyFlag.Layout)
    }
  }

  setupState(definition: ComponentStateDefinition): void {
    this.stateController.setupState(definition)
  }

  setState(stateName: string): void {
    const transition = this.stateController.transitionTo(stateName)

    if (!transition.changed) {
      return
    }

    if (transition.onSet) {
      transition.onSet()
    }

    if (transition.attributes) {
      this.set(transition.attributes)
    }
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

    this.rebuildChildrenLists()
    this.requestUpdate(DirtyFlag.Layout)

    return result
  }

  override remove(...objects: Object3D[]): this {
    const result = super.remove(...objects)

    this.rebuildChildrenLists()
    this.requestUpdate(DirtyFlag.Layout)

    return result
  }

  abstract parseParams(): void
  abstract updateLayout(): void
  abstract updateInner(): void

  onAfterUpdate(): void {}

  dispose(): void {
    this.traverse((obj) => {
      if (obj instanceof UINode) {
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
  }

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
  }
}
