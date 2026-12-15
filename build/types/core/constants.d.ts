export declare const DirtyFlag: {
    readonly None: 0;
    readonly Parse: 1;
    readonly Layout: 2;
    readonly Visual: 4;
    readonly All: 7;
};
export type DirtyFlagValue = (typeof DirtyFlag)[keyof typeof DirtyFlag];
export declare const TextType: {
    readonly MSDF: "MSDF";
};
export declare const FontKerning: {
    readonly NORMAL: "normal";
    readonly NONE: "none";
};
export declare const BestFit: {
    readonly NONE: "none";
    readonly SHRINK: "shrink";
    readonly GROW: "grow";
    readonly AUTO: "auto";
};
export declare const BackgroundSize: {
    readonly STRETCH: "stretch";
    readonly CONTAIN: "contain";
    readonly COVER: "cover";
};
export declare const BACKGROUND_MAPPING_INDEX: {
    readonly stretch: 0;
    readonly contain: 1;
    readonly cover: 2;
};
export declare const DEFAULT_FONT_SIZE = 0.05;
export declare const DEFAULT_OFFSET = 0;
export declare const DEFAULT_INTER_LINE = 0.01;
export declare const DEFAULT_LETTER_SPACING = 0;
export declare const DEFAULT_PADDING = 0;
export declare const DEFAULT_MARGIN = 0;
export declare const DEFAULT_GAP = 0;
export declare const DEFAULT_FONT_OPACITY = 1;
export declare const DEFAULT_BACKGROUND_OPACITY = 0.8;
export declare const DEFAULT_BACKGROUND_OPAQUE_OPACITY = 1;
export declare const DEFAULT_BORDER_RADIUS = 0.01;
export declare const DEFAULT_BORDER_WIDTH = 0;
export declare const DEFAULT_BORDER_OPACITY = 1;
export declare const DEFAULT_INLINE_BLOCK_SIZE = 0.3;
export declare const DEFAULT_FONT_PX_RANGE = 4;
export declare const DEFAULT_FONT_COLOR_HEX = 16777215;
export declare const DEFAULT_BACKGROUND_COLOR_HEX = 0;
export declare const DEFAULT_BACKGROUND_WHITE_HEX = 16777215;
export declare const DEFAULT_BORDER_COLOR_HEX = 0;
export declare const DEFAULT_BREAK_ON = "- ,.:?!\n";
export declare const DEFAULT_GLYPH_HEIGHT_RATIO = 0.7;
export declare const DEFAULT_GLYPH_WIDTH_DIVISOR = 3;
export declare const FRAME_MESH_NAME = "MeshUI-Frame";
export declare const MIN_BEST_FIT_FONT_SIZE = 0.001;
export declare const BEST_FIT_STEP_FACTOR = 0.05;
export declare const BEST_FIT_MAX_ITERATIONS = 100;
