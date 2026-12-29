import type { Texture } from 'three'
import { Block, type BlockOptions } from './components/block'
import { InlineBlock, type InlineBlockOptions } from './components/inline-block'
import { Text, type TextOptions } from './components/text'
import { UINode, type UINodeOptions } from './components/ui-node'
import {
  BackgroundSize,
  BestFit,
  DirtyFlag,
  FontKerning,
  TextType,
} from './core/constants'
import {
  createFontAsset,
  FontRegistry,
  type AddFontParams,
  type FontRecord,
  type FontRegistryOptions,
  type LoadFontParams,
} from './core/font-registry'
import { PROPERTY_REGISTRY } from './core/property-registry'
import { StateController } from './core/state-controller'
import { StyleStore } from './core/style-store'
import { Easings, TransitionController } from './core/transition-controller'
import type {
  BackgroundGradient,
  BackgroundSizeValue,
  BestFitValue,
  BorderRadiusTuple,
  BorderRadiusValue,
  ComponentStateDefinition,
  Disposable,
  EasingFunction,
  FontAsset,
  FontCharMetrics,
  FontCommon,
  FontDistanceField,
  FontInfo,
  FontJson,
  FontKerningEntry,
  FontKerningValue,
  FontSubscriber,
  ResolvedSpacing,
  SpacingTuple2,
  SpacingTuple4,
  SpacingValue,
  StyleInput,
  StyleProperties,
  TransitionConfig,
} from './core/types'
import {
  createUIContext,
  getDefaultUIContext,
  UIContext,
} from './core/ui-context'
import { UpdateScheduler } from './core/update-scheduler'
import {
  GazePointer,
  type GazePointerOptions,
  GazeReticle,
  type GazeReticleOptions,
  type GazeXRSessionLike,
  InteractionManager,
  type InteractionEvent,
  type InteractionHit,
  type InteractionManagerOptions,
  type InteractionStateNames,
  type InteractiveTargetCallbacks,
} from './interaction'
import { Keyboard } from './keyboard/keyboard'
import {
  getDefaultKeymapRegistry,
  KeymapRegistry,
} from './keyboard/keymap-registry'
import type {
  KeyboardKeyBlock,
  KeyboardOptions,
  KeyboardPanelBlock,
  KeyCharVariant,
  KeyItemDefinition,
  KeymapDefinition,
} from './keyboard/types'
import {
  AlignContent,
  AlignItems,
  AlignSelf,
  ContentDirection,
  Display,
  FlexWrap,
  GridAutoFlow,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  TextAlign,
  VerticalAlign,
  Whitespace,
  type AlignContentValue,
  type AlignItemsValue,
  type AlignSelfValue,
  type ContentDirectionValue,
  type DisplayValue,
  type FlexWrapValue,
  type GridAutoFlowValue,
  type JustifyContentValue,
  type JustifyItemsValue,
  type JustifySelfValue,
  type TextAlignValue,
  type VerticalAlignValue,
  type WhitespaceValue,
} from './layout/constants'
import { resolveSpacing } from './layout/spacing'
import type {
  GridFrTrack,
  GridMinMaxTrack,
  GridPlacement,
  GridPlacementValue,
  GridTemplateValue,
  GridTrackSize,
} from './layout/types'
import { ClippingController } from './rendering/clipping-controller'
import {
  disposeSharedFrameGeometry,
  Frame,
  getSharedFrameGeometry,
  isSharedGeometry,
} from './rendering/frame'
import { MaterialController } from './rendering/material-controller'
import { MSDFTextRenderer } from './rendering/text/msdf-text-renderer'
import { TextRendererRegistry } from './rendering/text/text-renderer-registry'
import type {
  BuildTextMeshParams,
  GlyphDimensions,
  KerningLookupParams,
  MeasureGlyphParams,
  TextRenderer,
  UpdateTextMeshParams,
} from './rendering/text/text-renderer.interface'

const update = (deltaSeconds?: number): void => {
  getDefaultUIContext().update(deltaSeconds)
}

export interface FontLibraryFacade {
  addFont(name: string, json: FontJson, texture?: Texture): FontAsset
  loadFont(params: LoadFontParams): Promise<FontAsset>
  hasFont(name: string): boolean
  getFont(name: string): FontAsset | undefined
  setFontFamily(
    subscriber: FontSubscriber,
    fontFamily: string | FontJson | FontAsset,
  ): void
  setFontTexture(
    subscriber: FontSubscriber,
    textureOrUrl: string | Texture,
  ): void
  getFontOf(subscriber: FontSubscriber): FontRecord | undefined
  dispose(): void
}

const FontLibrary: FontLibraryFacade = {
  addFont(name: string, json: FontJson, texture?: Texture): FontAsset {
    return getDefaultUIContext().fonts.addFont({ name, json, texture })
  },
  loadFont(params: LoadFontParams): Promise<FontAsset> {
    return getDefaultUIContext().fonts.loadFont(params)
  },
  hasFont(name: string): boolean {
    return getDefaultUIContext().fonts.hasFont(name)
  },
  getFont(name: string): FontAsset | undefined {
    return getDefaultUIContext().fonts.getFont(name)
  },
  setFontFamily(
    subscriber: FontSubscriber,
    fontFamily: string | FontJson | FontAsset,
  ): void {
    getDefaultUIContext().fonts.setFontFamily(subscriber, fontFamily)
  },
  setFontTexture(
    subscriber: FontSubscriber,
    textureOrUrl: string | Texture,
  ): void {
    getDefaultUIContext().fonts.setFontTexture(subscriber, textureOrUrl)
  },
  getFontOf(subscriber: FontSubscriber): FontRecord | undefined {
    return getDefaultUIContext().fonts.getFontOf(subscriber)
  },
  dispose(): void {
    getDefaultUIContext().fonts.dispose()
  },
}

const ThreeVRUI = {
  Block,
  Text,
  InlineBlock,
  Keyboard,
  FontLibrary,
  update,
  TextAlign,
  VerticalAlign,
  Whitespace,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  AlignContent,
  AlignItems,
  AlignSelf,
  ContentDirection,
  Display,
  FlexWrap,
  GridAutoFlow,
  DirtyFlag,
  Easings,
  GazePointer,
  GazeReticle,
  InteractionManager,
  TransitionController,
  UIContext,
  createUIContext,
  getDefaultUIContext,
  KeymapRegistry,
  getDefaultKeymapRegistry,
  TextRendererRegistry,
  MSDFTextRenderer,
}

const ThreeMeshUI = ThreeVRUI

export {
  AlignContent,
  AlignItems,
  AlignSelf,
  BackgroundSize,
  BestFit,
  Block,
  ClippingController,
  ContentDirection,
  createFontAsset,
  createUIContext,
  DirtyFlag,
  Display,
  disposeSharedFrameGeometry,
  Easings,
  FlexWrap,
  FontKerning,
  FontLibrary,
  FontRegistry,
  Frame,
  GazePointer,
  GazeReticle,
  getDefaultKeymapRegistry,
  getDefaultUIContext,
  getSharedFrameGeometry,
  GridAutoFlow,
  InlineBlock,
  InteractionManager,
  isSharedGeometry,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  Keyboard,
  KeymapRegistry,
  MaterialController,
  MSDFTextRenderer,
  PROPERTY_REGISTRY,
  resolveSpacing,
  StateController,
  StyleStore,
  Text,
  TextAlign,
  TextRendererRegistry,
  TextType,
  ThreeMeshUI,
  ThreeVRUI,
  TransitionController,
  UIContext,
  UINode,
  update,
  UpdateScheduler,
  VerticalAlign,
  Whitespace,
}

export type {
  AddFontParams,
  AlignContentValue,
  AlignItemsValue,
  AlignSelfValue,
  BackgroundGradient,
  BackgroundSizeValue,
  BestFitValue,
  BlockOptions,
  BorderRadiusTuple,
  BorderRadiusValue,
  BuildTextMeshParams,
  ComponentStateDefinition,
  ContentDirectionValue,
  DisplayValue,
  Disposable,
  EasingFunction,
  FlexWrapValue,
  FontAsset,
  FontCharMetrics,
  FontCommon,
  FontDistanceField,
  FontInfo,
  FontJson,
  FontKerningEntry,
  FontKerningValue,
  FontRecord,
  FontRegistryOptions,
  FontSubscriber,
  GazePointerOptions,
  GazeReticleOptions,
  GazeXRSessionLike,
  GlyphDimensions,
  GridAutoFlowValue,
  GridFrTrack,
  GridMinMaxTrack,
  GridPlacement,
  GridPlacementValue,
  GridTemplateValue,
  GridTrackSize,
  InlineBlockOptions,
  InteractionEvent,
  InteractionHit,
  InteractionManagerOptions,
  InteractionStateNames,
  InteractiveTargetCallbacks,
  JustifyContentValue,
  JustifyItemsValue,
  JustifySelfValue,
  KerningLookupParams,
  KeyboardKeyBlock,
  KeyboardOptions,
  KeyboardPanelBlock,
  KeyCharVariant,
  KeyItemDefinition,
  KeymapDefinition,
  LoadFontParams,
  MeasureGlyphParams,
  ResolvedSpacing,
  SpacingTuple2,
  SpacingTuple4,
  SpacingValue,
  StyleInput,
  StyleProperties,
  TextAlignValue,
  TextOptions,
  TextRenderer,
  TransitionConfig,
  UINodeOptions,
  UpdateTextMeshParams,
  VerticalAlignValue,
  WhitespaceValue,
}

export default ThreeVRUI
