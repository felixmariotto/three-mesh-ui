import type { Color, Side, Texture } from 'three';
import type { AlignContentValue, AlignItemsValue, AlignSelfValue, ContentDirectionValue, DisplayValue, FlexWrapValue, GridAutoFlowValue, JustifyContentValue, JustifyItemsValue, JustifySelfValue, TextAlignValue, VerticalAlignValue, WhitespaceValue } from '../layout/constants';
import type { GridPlacementValue, GridTemplateValue, GridTrackSize } from '../layout/types';
import type { BackgroundSize, BestFit, FontKerning } from './constants';
export type BackgroundSizeValue = (typeof BackgroundSize)[keyof typeof BackgroundSize];
export type BestFitValue = (typeof BestFit)[keyof typeof BestFit];
export type FontKerningValue = (typeof FontKerning)[keyof typeof FontKerning];
export type BorderRadiusTuple = [
    topLeft: number,
    topRight: number,
    bottomRight: number,
    bottomLeft: number
];
export type BorderRadiusValue = number | BorderRadiusTuple;
export type SpacingTuple2 = readonly [number, number];
export type SpacingTuple4 = readonly [number, number, number, number];
export type SpacingValue = number | SpacingTuple2 | SpacingTuple4;
export interface ResolvedSpacing {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
}
export interface BackgroundGradient {
    readonly colors: readonly [Color, Color];
    readonly angle?: number;
}
export interface Disposable {
    dispose(): void;
}
export interface FontCharMetrics {
    readonly id?: number;
    readonly char: string;
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly xoffset: number;
    readonly yoffset: number;
    readonly xadvance: number;
}
export interface FontKerningEntry {
    readonly first: number;
    readonly second: number;
    readonly amount: number;
}
export interface FontInfo {
    readonly face?: string;
    readonly size: number;
    readonly charset: readonly string[];
}
export interface FontCommon {
    readonly lineHeight: number;
    readonly base: number;
    readonly scaleW: number;
    readonly scaleH: number;
}
export interface FontDistanceField {
    readonly distanceRange?: number;
}
export interface FontJson {
    readonly info: FontInfo;
    readonly common: FontCommon;
    readonly chars: readonly FontCharMetrics[];
    readonly kernings?: readonly FontKerningEntry[];
    readonly distanceField?: FontDistanceField;
}
export interface FontAsset {
    readonly name: string;
    readonly json: FontJson;
    readonly charsByChar: ReadonlyMap<string, FontCharMetrics>;
    readonly kernings: ReadonlyMap<string, number>;
    readonly texture?: Texture;
}
export interface StyleProperties {
    width: number | undefined;
    height: number | undefined;
    minWidth: number | undefined;
    maxWidth: number | undefined;
    minHeight: number | undefined;
    maxHeight: number | undefined;
    padding: SpacingValue;
    margin: SpacingValue;
    gap: number;
    columnGap: number | undefined;
    rowGap: number | undefined;
    display: DisplayValue;
    gridTemplateColumns: GridTemplateValue | undefined;
    gridTemplateRows: GridTemplateValue | undefined;
    gridAutoColumns: GridTrackSize;
    gridAutoRows: GridTrackSize;
    gridAutoFlow: GridAutoFlowValue;
    justifyItems: JustifyItemsValue;
    alignContent: AlignContentValue;
    gridColumn: GridPlacementValue | undefined;
    gridRow: GridPlacementValue | undefined;
    justifySelf: JustifySelfValue;
    content: string | undefined;
    fontFamily: string | FontJson | FontAsset | null;
    fontTexture: string | Texture | null;
    fontSize: number;
    fontColor: Color;
    fontOpacity: number;
    fontKerning: FontKerningValue;
    fontSupersampling: boolean;
    letterSpacing: number;
    interLine: number;
    breakOn: string;
    whiteSpace: WhitespaceValue;
    textAlign: TextAlignValue;
    textType: string;
    justifyContent: JustifyContentValue;
    alignItems: AlignItemsValue;
    alignSelf: AlignSelfValue;
    contentDirection: ContentDirectionValue;
    flexWrap: FlexWrapValue;
    flexGrow: number;
    flexShrink: number;
    verticalAlign: VerticalAlignValue;
    backgroundColor: Color;
    backgroundOpacity: number;
    backgroundTexture: Texture | null;
    backgroundSize: BackgroundSizeValue;
    backgroundGradient: BackgroundGradient | null;
    side: Side;
    borderRadius: BorderRadiusValue;
    borderWidth: number;
    borderColor: Color;
    borderOpacity: number;
    hiddenOverflow: boolean;
    bestFit: BestFitValue;
    offset: number;
}
export type StyleInput = Partial<StyleProperties> & {
    [key: string]: unknown;
};
export type EasingFunction = (t: number) => number;
export interface TransitionConfig {
    readonly duration: number;
    readonly easing?: EasingFunction;
}
export interface ComponentStateDefinition {
    readonly state: string;
    readonly attributes?: StyleInput;
    readonly onSet?: () => void;
    readonly transition?: TransitionConfig;
}
export interface UpdatableNode {
    readonly id: number;
    readonly isUI: boolean;
    readonly parentUI: UpdatableNode | null;
    readonly childrenUIs: readonly UpdatableNode[];
    parseParams(): void;
    measureLayout?(): void;
    updateLayout(): void;
    updateInner(): void;
    onAfterUpdate(): void;
    traverse(callback: (child: unknown) => void): void;
    stepTransitions?(deltaSeconds: number): boolean;
}
export interface FontSubscriber {
    readonly id: number;
    readonly parentUI: FontSubscriber | null;
    onFontFamilyLoaded(asset: FontAsset): void;
    onFontTextureLoaded(texture: Texture): void;
}
export interface NodeKindFlags {
    readonly isBlock: boolean;
    readonly isInlineBlock: boolean;
    readonly isText: boolean;
}
