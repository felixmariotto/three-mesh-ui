import type { Texture } from 'three';
import { Block, type BlockOptions } from './components/block';
import { InlineBlock, type InlineBlockOptions } from './components/inline-block';
import { Text, type TextOptions } from './components/text';
import { UINode, type UINodeOptions } from './components/ui-node';
import { BackgroundSize, BestFit, DirtyFlag, FontKerning, TextType } from './core/constants';
import { createFontAsset, FontRegistry, type AddFontParams, type FontRecord } from './core/font-registry';
import { PROPERTY_REGISTRY } from './core/property-registry';
import { StateController } from './core/state-controller';
import { StyleStore } from './core/style-store';
import type { BackgroundSizeValue, BestFitValue, BorderRadiusTuple, BorderRadiusValue, ComponentStateDefinition, Disposable, FontAsset, FontCharMetrics, FontCommon, FontDistanceField, FontInfo, FontJson, FontKerningEntry, FontKerningValue, FontSubscriber, ResolvedSpacing, SpacingTuple2, SpacingTuple4, SpacingValue, StyleInput, StyleProperties } from './core/types';
import { createUIContext, getDefaultUIContext, UIContext } from './core/ui-context';
import { UpdateScheduler } from './core/update-scheduler';
import { Keyboard } from './keyboard/keyboard';
import { getDefaultKeymapRegistry, KeymapRegistry } from './keyboard/keymap-registry';
import type { KeyboardKeyBlock, KeyboardOptions, KeyboardPanelBlock, KeyCharVariant, KeyItemDefinition, KeymapDefinition } from './keyboard/types';
import { AlignItems, ContentDirection, JustifyContent, TextAlign, Whitespace, type AlignItemsValue, type ContentDirectionValue, type JustifyContentValue, type TextAlignValue, type WhitespaceValue } from './layout/constants';
import { resolveSpacing } from './layout/spacing';
import { ClippingController } from './rendering/clipping-controller';
import { disposeSharedFrameGeometry, Frame, getSharedFrameGeometry, isSharedGeometry } from './rendering/frame';
import { MaterialController } from './rendering/material-controller';
import { MSDFTextRenderer } from './rendering/text/msdf-text-renderer';
import { TextRendererRegistry } from './rendering/text/text-renderer-registry';
import type { BuildTextMeshParams, GlyphDimensions, KerningLookupParams, MeasureGlyphParams, TextRenderer, UpdateTextMeshParams } from './rendering/text/text-renderer.interface';
declare const update: () => void;
export interface FontLibraryFacade {
    addFont(name: string, json: FontJson, texture?: Texture): FontAsset;
    setFontFamily(subscriber: FontSubscriber, fontFamily: string | FontJson | FontAsset): void;
    setFontTexture(subscriber: FontSubscriber, textureOrUrl: string | Texture): void;
    getFontOf(subscriber: FontSubscriber): FontRecord | undefined;
}
declare const FontLibrary: FontLibraryFacade;
declare const ThreeMeshUI: {
    Block: typeof Block;
    Text: typeof Text;
    InlineBlock: typeof InlineBlock;
    Keyboard: typeof Keyboard;
    FontLibrary: FontLibraryFacade;
    update: () => void;
    TextAlign: {
        readonly LEFT: "left";
        readonly RIGHT: "right";
        readonly CENTER: "center";
        readonly JUSTIFY: "justify";
        readonly JUSTIFY_LEFT: "justify-left";
        readonly JUSTIFY_RIGHT: "justify-right";
        readonly JUSTIFY_CENTER: "justify-center";
    };
    Whitespace: {
        readonly NORMAL: "normal";
        readonly PRE_LINE: "pre-line";
        readonly PRE_WRAP: "pre-wrap";
        readonly PRE: "pre";
        readonly NOWRAP: "nowrap";
    };
    JustifyContent: {
        readonly START: "start";
        readonly CENTER: "center";
        readonly END: "end";
        readonly SPACE_AROUND: "space-around";
        readonly SPACE_BETWEEN: "space-between";
        readonly SPACE_EVENLY: "space-evenly";
    };
    AlignItems: {
        readonly START: "start";
        readonly CENTER: "center";
        readonly END: "end";
        readonly STRETCH: "stretch";
    };
    ContentDirection: {
        readonly ROW: "row";
        readonly ROW_REVERSE: "row-reverse";
        readonly COLUMN: "column";
        readonly COLUMN_REVERSE: "column-reverse";
    };
    DirtyFlag: {
        readonly None: 0;
        readonly Parse: 1;
        readonly Layout: 2;
        readonly Visual: 4;
        readonly All: 7;
    };
    UIContext: typeof UIContext;
    createUIContext: typeof createUIContext;
    getDefaultUIContext: typeof getDefaultUIContext;
    KeymapRegistry: typeof KeymapRegistry;
    getDefaultKeymapRegistry: typeof getDefaultKeymapRegistry;
    TextRendererRegistry: typeof TextRendererRegistry;
    MSDFTextRenderer: typeof MSDFTextRenderer;
};
export { AlignItems, BackgroundSize, BestFit, Block, ClippingController, ContentDirection, createFontAsset, createUIContext, DirtyFlag, disposeSharedFrameGeometry, FontKerning, FontLibrary, FontRegistry, Frame, getDefaultKeymapRegistry, getDefaultUIContext, getSharedFrameGeometry, InlineBlock, isSharedGeometry, JustifyContent, Keyboard, KeymapRegistry, MaterialController, MSDFTextRenderer, PROPERTY_REGISTRY, resolveSpacing, StateController, StyleStore, Text, TextAlign, TextRendererRegistry, TextType, UIContext, UINode, update, UpdateScheduler, Whitespace, };
export type { AddFontParams, AlignItemsValue, BackgroundSizeValue, BestFitValue, BlockOptions, BorderRadiusTuple, BorderRadiusValue, BuildTextMeshParams, ComponentStateDefinition, ContentDirectionValue, Disposable, FontAsset, FontCharMetrics, FontCommon, FontDistanceField, FontInfo, FontJson, FontKerningEntry, FontKerningValue, FontRecord, FontSubscriber, GlyphDimensions, InlineBlockOptions, JustifyContentValue, KerningLookupParams, KeyboardKeyBlock, KeyboardOptions, KeyboardPanelBlock, KeyCharVariant, KeyItemDefinition, KeymapDefinition, MeasureGlyphParams, ResolvedSpacing, SpacingTuple2, SpacingTuple4, SpacingValue, StyleInput, StyleProperties, TextAlignValue, TextOptions, TextRenderer, UINodeOptions, UpdateTextMeshParams, WhitespaceValue, };
export default ThreeMeshUI;
