import type { ResolvedSpacing, SpacingValue } from '../core/types';
import type { AlignContentValue, AlignItemsValue, AlignSelfValue, ContentDirectionValue, FlexWrapValue, GridAutoFlowValue, JustifyContentValue, JustifyItemsValue, JustifySelfValue, LineBreakKindValue, TextAlignValue, VerticalAlignValue, WhitespaceValue } from './constants';
export type GridFrTrack = `${number}fr`;
export interface GridMinMaxTrack {
    readonly min: number | 'auto';
    readonly max: number | 'auto' | GridFrTrack;
}
export type GridTrackSize = number | 'auto' | GridFrTrack | GridMinMaxTrack;
export type GridTemplateValue = number | readonly GridTrackSize[];
export interface GridPlacement {
    readonly start?: number;
    readonly end?: number;
    readonly span?: number;
}
export type GridPlacementValue = number | GridPlacement;
export interface LayoutBoxInput {
    readonly id: number;
    readonly width: number;
    readonly height: number;
    readonly margin: SpacingValue | ResolvedSpacing;
    readonly hasExplicitWidth?: boolean;
    readonly hasExplicitHeight?: boolean;
    readonly minWidth?: number;
    readonly maxWidth?: number;
    readonly minHeight?: number;
    readonly maxHeight?: number;
    readonly flexGrow?: number;
    readonly flexShrink?: number;
    readonly alignSelf?: AlignSelfValue;
    readonly gridColumn?: GridPlacementValue;
    readonly gridRow?: GridPlacementValue;
    readonly justifySelf?: JustifySelfValue;
}
export interface BoxPosition {
    x: number;
    y: number;
    width?: number;
    height?: number;
}
export interface BlockLayoutParams {
    readonly containerWidth: number;
    readonly containerHeight: number;
    readonly padding: SpacingValue | ResolvedSpacing;
    readonly gap?: number;
    readonly contentDirection: ContentDirectionValue;
    readonly justifyContent: JustifyContentValue;
    readonly alignItems: AlignItemsValue;
    readonly flexWrap?: FlexWrapValue;
    readonly children: readonly LayoutBoxInput[];
    readonly out?: Map<number, BoxPosition>;
}
export interface GridMeasureParams {
    readonly availableWidth: number;
    readonly availableHeight: number;
    readonly columnGap?: number;
    readonly rowGap?: number;
    readonly gridTemplateColumns?: GridTemplateValue;
    readonly gridTemplateRows?: GridTemplateValue;
    readonly gridAutoColumns?: GridTrackSize;
    readonly gridAutoRows?: GridTrackSize;
    readonly gridAutoFlow?: GridAutoFlowValue;
    readonly children: readonly LayoutBoxInput[];
}
export interface GridLayoutParams {
    readonly containerWidth: number;
    readonly containerHeight: number;
    readonly padding: SpacingValue | ResolvedSpacing;
    readonly columnGap?: number;
    readonly rowGap?: number;
    readonly gridTemplateColumns?: GridTemplateValue;
    readonly gridTemplateRows?: GridTemplateValue;
    readonly gridAutoColumns?: GridTrackSize;
    readonly gridAutoRows?: GridTrackSize;
    readonly gridAutoFlow?: GridAutoFlowValue;
    readonly justifyContent: JustifyContentValue;
    readonly alignContent: AlignContentValue;
    readonly justifyItems: JustifyItemsValue;
    readonly alignItems: AlignItemsValue;
    readonly children: readonly LayoutBoxInput[];
    readonly out?: Map<number, BoxPosition>;
}
export interface InlineGlyph {
    width: number;
    height: number;
    anchor: number;
    xadvance?: number;
    xoffset?: number;
    kerning?: number;
    offsetX: number;
    offsetY: number;
    lineBreak: LineBreakKindValue;
    glyph?: string;
    fontSize?: number;
    lineHeight?: number;
    lineBase?: number;
    verticalAlign?: VerticalAlignValue;
}
export type InlineLine = InlineGlyph[] & {
    lineHeight: number;
    lineBase: number;
    width: number;
    height: number;
    x: number;
    y: number;
};
export type InlineLinesResult = InlineLine[] & {
    width: number;
    height: number;
    interLine: number;
};
export interface InlineChildSource {
    readonly isText: boolean;
    readonly isInlineBlock: boolean;
    readonly inlines: InlineGlyph[] | null;
    readonly fontSize: number;
    readonly letterSpacing: number;
    readonly whiteSpace: WhitespaceValue;
    readonly breakOn: string;
}
export interface InlineLayoutParams {
    readonly innerWidth: number;
    readonly innerHeight: number;
    readonly interLine: number;
    readonly justifyContent: JustifyContentValue;
    readonly textAlign: TextAlignValue;
    readonly whiteSpace: WhitespaceValue;
    readonly children: readonly InlineChildSource[];
}
