import type { Color, Texture } from 'three';
import type { AlignItemsValue, ContentDirectionValue, JustifyContentValue, TextAlignValue, WhitespaceValue } from '../layout/constants';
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
    padding: SpacingValue;
    margin: SpacingValue;
    gap: number;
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
    contentDirection: ContentDirectionValue;
    backgroundColor: Color;
    backgroundOpacity: number;
    backgroundTexture: Texture | null;
    backgroundSize: BackgroundSizeValue;
    borderRadius: BorderRadiusValue;
    borderWidth: number;
    borderColor: Color;
    borderOpacity: number;
    hiddenOverflow: boolean;
    bestFit: BestFitValue;
    offset: number;
}
export type StyleInput = Partial<StyleProperties> & {
    alignContent?: AlignItemsValue | TextAlignValue;
    [key: string]: unknown;
};
export interface ComponentStateDefinition {
    readonly state: string;
    readonly attributes?: StyleInput;
    readonly onSet?: () => void;
}
export interface UpdatableNode {
    readonly id: number;
    readonly isUI: boolean;
    readonly parentUI: UpdatableNode | null;
    readonly childrenUIs: readonly UpdatableNode[];
    parseParams(): void;
    updateLayout(): void;
    updateInner(): void;
    onAfterUpdate(): void;
    traverse(callback: (child: unknown) => void): void;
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
