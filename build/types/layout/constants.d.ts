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
export declare const BEST_FIT_MAX_ITERATIONS = 10;
export declare const BEST_FIT_EPSILON = 5e-10;
export declare const BEST_FIT_INITIAL_MULTIPLIER = 1;
export declare const BEST_FIT_MAX_INITIAL_MULTIPLIER = 2;
export declare const BEST_FIT_MIN_SHRINK_MULTIPLIER = 0;
