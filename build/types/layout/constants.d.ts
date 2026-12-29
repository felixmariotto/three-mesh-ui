export declare const Display: {
    readonly FLEX: "flex";
    readonly GRID: "grid";
};
export type DisplayValue = (typeof Display)[keyof typeof Display];
export declare const GridAutoFlow: {
    readonly ROW: "row";
    readonly COLUMN: "column";
};
export type GridAutoFlowValue = (typeof GridAutoFlow)[keyof typeof GridAutoFlow];
export declare const JustifyItems: {
    readonly START: "start";
    readonly CENTER: "center";
    readonly END: "end";
    readonly STRETCH: "stretch";
};
export type JustifyItemsValue = (typeof JustifyItems)[keyof typeof JustifyItems];
export declare const JustifySelf: {
    readonly AUTO: "auto";
    readonly START: "start";
    readonly CENTER: "center";
    readonly END: "end";
    readonly STRETCH: "stretch";
};
export type JustifySelfValue = (typeof JustifySelf)[keyof typeof JustifySelf];
export declare const AlignContent: {
    readonly START: "start";
    readonly CENTER: "center";
    readonly END: "end";
    readonly SPACE_AROUND: "space-around";
    readonly SPACE_BETWEEN: "space-between";
    readonly SPACE_EVENLY: "space-evenly";
};
export type AlignContentValue = (typeof AlignContent)[keyof typeof AlignContent];
export declare const ContentDirection: {
    readonly ROW: "row";
    readonly ROW_REVERSE: "row-reverse";
    readonly COLUMN: "column";
    readonly COLUMN_REVERSE: "column-reverse";
};
export type ContentDirectionValue = (typeof ContentDirection)[keyof typeof ContentDirection];
export declare const JustifyContent: {
    readonly START: "start";
    readonly CENTER: "center";
    readonly END: "end";
    readonly SPACE_AROUND: "space-around";
    readonly SPACE_BETWEEN: "space-between";
    readonly SPACE_EVENLY: "space-evenly";
};
export type JustifyContentValue = (typeof JustifyContent)[keyof typeof JustifyContent];
export declare const AlignItems: {
    readonly START: "start";
    readonly CENTER: "center";
    readonly END: "end";
    readonly STRETCH: "stretch";
};
export type AlignItemsValue = (typeof AlignItems)[keyof typeof AlignItems];
export declare const AlignSelf: {
    readonly AUTO: "auto";
    readonly START: "start";
    readonly CENTER: "center";
    readonly END: "end";
    readonly STRETCH: "stretch";
};
export type AlignSelfValue = (typeof AlignSelf)[keyof typeof AlignSelf];
export declare const FlexWrap: {
    readonly NOWRAP: "nowrap";
    readonly WRAP: "wrap";
    readonly WRAP_REVERSE: "wrap-reverse";
};
export type FlexWrapValue = (typeof FlexWrap)[keyof typeof FlexWrap];
export declare const VerticalAlign: {
    readonly TOP: "top";
    readonly MIDDLE: "middle";
    readonly BOTTOM: "bottom";
    readonly BASELINE: "baseline";
};
export type VerticalAlignValue = (typeof VerticalAlign)[keyof typeof VerticalAlign];
export declare const TextAlign: {
    readonly LEFT: "left";
    readonly RIGHT: "right";
    readonly CENTER: "center";
    readonly JUSTIFY: "justify";
    readonly JUSTIFY_LEFT: "justify-left";
    readonly JUSTIFY_RIGHT: "justify-right";
    readonly JUSTIFY_CENTER: "justify-center";
};
export type TextAlignValue = (typeof TextAlign)[keyof typeof TextAlign];
export declare const Whitespace: {
    readonly NORMAL: "normal";
    readonly PRE_LINE: "pre-line";
    readonly PRE_WRAP: "pre-wrap";
    readonly PRE: "pre";
    readonly NOWRAP: "nowrap";
};
export type WhitespaceValue = (typeof Whitespace)[keyof typeof Whitespace];
export declare const LineBreakKind: {
    readonly POSSIBLE: "possible";
    readonly MANDATORY: "mandatory";
};
export type LineBreakKindValue = (typeof LineBreakKind)[keyof typeof LineBreakKind] | null;
export declare const WHITE_CHARS: Readonly<Record<string, number>>;
export declare const BEST_FIT_HEIGHT_TOLERANCE = 0.075;
export declare const BEST_FIT_RELATIVE_TOLERANCE = 0.02;
export declare const BEST_FIT_MIN_TOLERANCE = 0.0001;
export declare const BEST_FIT_MAX_ITERATIONS = 10;
export declare const BEST_FIT_EPSILON = 5e-10;
export declare const BEST_FIT_INITIAL_MULTIPLIER = 1;
export declare const BEST_FIT_MAX_INITIAL_MULTIPLIER = 2;
export declare const BEST_FIT_MIN_SHRINK_MULTIPLIER = 0;
