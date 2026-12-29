var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { FrontSide, Mesh, PlaneGeometry, CanvasTexture, DataTexture, RGBAFormat, Color, Vector2, ShaderMaterial, NoColorSpace, FileLoader, TextureLoader, LinearFilter, BufferGeometry, Box3, Sphere, BufferAttribute, Vector3, Plane, Object3D } from "three";
const DirtyFlag = {
  None: 0,
  Parse: 1,
  Layout: 2,
  Visual: 4,
  All: 7
};
const TextType = {
  MSDF: "MSDF"
};
const FontKerning = {
  NORMAL: "normal",
  NONE: "none"
};
const BestFit = {
  NONE: "none",
  SHRINK: "shrink",
  GROW: "grow",
  AUTO: "auto"
};
const BackgroundSize = {
  STRETCH: "stretch",
  CONTAIN: "contain",
  COVER: "cover"
};
const BACKGROUND_MAPPING_INDEX = {
  [BackgroundSize.STRETCH]: 0,
  [BackgroundSize.CONTAIN]: 1,
  [BackgroundSize.COVER]: 2
};
const DEFAULT_FONT_SIZE = 0.05;
const DEFAULT_OFFSET = 0;
const DEFAULT_INTER_LINE = 0.01;
const DEFAULT_LETTER_SPACING = 0;
const DEFAULT_PADDING = 0;
const DEFAULT_MARGIN = 0;
const DEFAULT_GAP = 0;
const DEFAULT_SIDE = FrontSide;
const DEFAULT_GRADIENT_ANGLE = 180;
const DEFAULT_FONT_OPACITY = 1;
const DEFAULT_BACKGROUND_OPACITY = 0.8;
const DEFAULT_BACKGROUND_OPAQUE_OPACITY = 1;
const DEFAULT_BORDER_RADIUS = 0.01;
const DEFAULT_BORDER_WIDTH = 0;
const DEFAULT_BORDER_OPACITY = 1;
const DEFAULT_INLINE_BLOCK_SIZE = 0.3;
const DEFAULT_FONT_PX_RANGE = 4;
const DEFAULT_FONT_COLOR_HEX = 16777215;
const DEFAULT_BACKGROUND_COLOR_HEX = 0;
const DEFAULT_BACKGROUND_WHITE_HEX = 16777215;
const DEFAULT_BORDER_COLOR_HEX = 0;
const DEFAULT_BREAK_ON = "- ,.:?!\n";
const DEFAULT_GLYPH_HEIGHT_RATIO = 0.7;
const DEFAULT_GLYPH_WIDTH_DIVISOR = 3;
const FRAME_MESH_NAME = "MeshUI-Frame";
const Display = {
  FLEX: "flex",
  GRID: "grid"
};
const GridAutoFlow = {
  ROW: "row",
  COLUMN: "column"
};
const JustifyItems = {
  START: "start",
  CENTER: "center",
  END: "end",
  STRETCH: "stretch"
};
const JustifySelf = {
  AUTO: "auto",
  START: "start",
  CENTER: "center",
  END: "end",
  STRETCH: "stretch"
};
const AlignContent = {
  START: "start",
  CENTER: "center",
  END: "end",
  SPACE_AROUND: "space-around",
  SPACE_BETWEEN: "space-between",
  SPACE_EVENLY: "space-evenly"
};
const ContentDirection = {
  ROW: "row",
  ROW_REVERSE: "row-reverse",
  COLUMN: "column",
  COLUMN_REVERSE: "column-reverse"
};
const JustifyContent = {
  START: "start",
  CENTER: "center",
  END: "end",
  SPACE_AROUND: "space-around",
  SPACE_BETWEEN: "space-between",
  SPACE_EVENLY: "space-evenly"
};
const AlignItems = {
  START: "start",
  CENTER: "center",
  END: "end",
  STRETCH: "stretch"
};
const AlignSelf = {
  AUTO: "auto",
  START: "start",
  CENTER: "center",
  END: "end",
  STRETCH: "stretch"
};
const FlexWrap = {
  NOWRAP: "nowrap",
  WRAP: "wrap",
  WRAP_REVERSE: "wrap-reverse"
};
const VerticalAlign = {
  TOP: "top",
  MIDDLE: "middle",
  BOTTOM: "bottom",
  BASELINE: "baseline"
};
const TextAlign = {
  LEFT: "left",
  RIGHT: "right",
  CENTER: "center",
  JUSTIFY: "justify",
  JUSTIFY_LEFT: "justify-left",
  JUSTIFY_RIGHT: "justify-right",
  JUSTIFY_CENTER: "justify-center"
};
const Whitespace = {
  NORMAL: "normal",
  PRE_LINE: "pre-line",
  PRE_WRAP: "pre-wrap",
  PRE: "pre",
  NOWRAP: "nowrap"
};
const LineBreakKind = {
  POSSIBLE: "possible",
  MANDATORY: "mandatory"
};
const WHITE_CHARS = {
  " ": 0.5,
  "\n": 0,
  "	": 2
};
const BEST_FIT_RELATIVE_TOLERANCE = 0.02;
const BEST_FIT_MIN_TOLERANCE = 1e-4;
const BEST_FIT_MAX_ITERATIONS = 10;
const BEST_FIT_INITIAL_MULTIPLIER = 1;
const BEST_FIT_MAX_INITIAL_MULTIPLIER = 2;
const BEST_FIT_MIN_SHRINK_MULTIPLIER = 0;
function writeResolvedSpacing(value, out) {
  if (typeof value === "number") {
    out.top = value;
    out.right = value;
    out.bottom = value;
    out.left = value;
    return out;
  }
  if (value.length === 2) {
    out.top = value[0];
    out.right = value[1];
    out.bottom = value[0];
    out.left = value[1];
    return out;
  }
  out.top = value[0];
  out.right = value[1];
  out.bottom = value[2];
  out.left = value[3];
  return out;
}
function isResolvedSpacing(value) {
  return typeof value === "object" && "top" in value;
}
function toResolvedSpacing(value, out) {
  if (isResolvedSpacing(value)) {
    return value;
  }
  return writeResolvedSpacing(value, out);
}
function resolveSpacing(value) {
  return writeResolvedSpacing(value, {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  });
}
const DIRECTION_CONFIGS = {
  [ContentDirection.ROW]: {
    isRow: true,
    reverse: 1,
    primaryAxis: "x",
    secondaryAxis: "y"
  },
  [ContentDirection.ROW_REVERSE]: {
    isRow: true,
    reverse: -1,
    primaryAxis: "x",
    secondaryAxis: "y"
  },
  [ContentDirection.COLUMN]: {
    isRow: false,
    reverse: -1,
    primaryAxis: "y",
    secondaryAxis: "x"
  },
  [ContentDirection.COLUMN_REVERSE]: {
    isRow: false,
    reverse: 1,
    primaryAxis: "y",
    secondaryAxis: "x"
  }
};
const JUSTIFY_SHIFT_STRATEGIES = {
  [JustifyContent.START]: () => 0,
  [JustifyContent.CENTER]: (remainingSpace) => remainingSpace / 2,
  [JustifyContent.END]: (remainingSpace) => remainingSpace,
  [JustifyContent.SPACE_AROUND]: () => 0,
  [JustifyContent.SPACE_BETWEEN]: () => 0,
  [JustifyContent.SPACE_EVENLY]: () => 0
};
const WRAP_EPSILON = 1e-6;
const FLEX_EPSILON = 1e-9;
const SCRATCH_CHILD_MARGIN$1 = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0
};
const SCRATCH_CONTAINER_PAD$1 = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0
};
const ACTIVE_CHILD_IDS$1 = /* @__PURE__ */ new Set();
const FLEX_LINE_POOL = [];
const RESOLVED_PRIMARY = [];
let frozenFlags$1 = new Uint8Array(16);
function ensureFrozenFlagsCapacity(size) {
  if (frozenFlags$1.length < size) {
    frozenFlags$1 = new Uint8Array(Math.max(size, frozenFlags$1.length * 2));
  }
}
function getPooledFlexLine(index) {
  let line = FLEX_LINE_POOL[index];
  if (!line) {
    line = {
      startIndex: 0,
      endIndex: 0,
      baseUsed: 0,
      crossSize: 0,
      hasFlex: false
    };
    FLEX_LINE_POOL[index] = line;
  }
  return line;
}
function clampDimension(params) {
  let result = params.value;
  if (params.max !== void 0 && result > params.max) {
    result = params.max;
  }
  if (params.min !== void 0 && result < params.min) {
    result = params.min;
  }
  return Math.max(0, result);
}
function computeGapTotal(count, gap) {
  return count > 1 ? gap * (count - 1) : 0;
}
function computeJustificationMargin(params) {
  const { justifyContent, index, count, remainingSpace, reverse } = params;
  if (remainingSpace <= 0 || count <= 1) {
    return 0;
  }
  if (justifyContent === JustifyContent.SPACE_BETWEEN) {
    return remainingSpace / (count - 1) * reverse * index;
  }
  if (justifyContent === JustifyContent.SPACE_EVENLY) {
    return remainingSpace / (count + 1) * reverse * (index + 1);
  }
  if (justifyContent === JustifyContent.SPACE_AROUND) {
    const step = remainingSpace / count * reverse;
    return step / 2 + step * index;
  }
  return 0;
}
function alignBandStart(params) {
  const { bandCenter, bandSize, childCrossSize, childMargin, isRow } = params;
  if (isRow) {
    const topEdge = bandCenter + bandSize / 2;
    return topEdge - childCrossSize / 2 - childMargin.top;
  }
  const leftEdge = bandCenter - bandSize / 2;
  return leftEdge + childCrossSize / 2 + childMargin.left;
}
function alignBandCenter(params) {
  const { bandCenter, childMargin, isRow } = params;
  if (isRow) {
    return bandCenter + (childMargin.bottom - childMargin.top) / 2;
  }
  return bandCenter + (childMargin.left - childMargin.right) / 2;
}
const ALIGN_STRATEGIES = {
  [AlignItems.CENTER]: alignBandCenter,
  [AlignItems.STRETCH]: (params) => {
    if (params.isStretched) {
      return alignBandCenter(params);
    }
    return alignBandStart(params);
  },
  [AlignItems.START]: alignBandStart,
  [AlignItems.END]: ({
    bandCenter,
    bandSize,
    childCrossSize,
    childMargin,
    isRow
  }) => {
    if (isRow) {
      const bottomEdge = bandCenter - bandSize / 2;
      return bottomEdge + childCrossSize / 2 + childMargin.bottom;
    }
    const rightEdge = bandCenter + bandSize / 2;
    return rightEdge - childCrossSize / 2 - childMargin.right;
  }
};
function getPrimaryStartPos(params) {
  const { containerWidth, containerHeight, pad, config } = params;
  if (config.isRow) {
    return config.reverse === 1 ? -containerWidth / 2 + pad.left : containerWidth / 2 - pad.right;
  }
  return config.reverse === -1 ? containerHeight / 2 - pad.top : -containerHeight / 2 + pad.bottom;
}
function getPrimaryMarginStart(margin, config) {
  if (config.isRow) {
    return config.reverse === 1 ? margin.left : margin.right;
  }
  return config.reverse === -1 ? margin.top : margin.bottom;
}
function getPrimaryMarginEnd(margin, config) {
  if (config.isRow) {
    return config.reverse === 1 ? margin.right : margin.left;
  }
  return config.reverse === -1 ? margin.bottom : margin.top;
}
function partitionFlexLines(params) {
  const { children, maxPrimary, gap, isRow, allowWrap } = params;
  const canWrap = allowWrap && Number.isFinite(maxPrimary);
  let lineCount = 0;
  let currentLine = null;
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    const margin = toResolvedSpacing(child.margin, SCRATCH_CHILD_MARGIN$1);
    const primary = isRow ? child.width : child.height;
    const cross = isRow ? child.height : child.width;
    const outerPrimary = primary + (isRow ? margin.left + margin.right : margin.top + margin.bottom);
    const outerCross = cross + (isRow ? margin.top + margin.bottom : margin.left + margin.right);
    const itemHasFlex = (child.flexGrow ?? 0) > 0 || (child.flexShrink ?? 0) > 0;
    if (!currentLine) {
      currentLine = getPooledFlexLine(lineCount++);
      currentLine.startIndex = i;
      currentLine.endIndex = i + 1;
      currentLine.baseUsed = outerPrimary;
      currentLine.crossSize = outerCross;
      currentLine.hasFlex = itemHasFlex;
      continue;
    }
    const nextUsed = currentLine.baseUsed + gap + outerPrimary;
    if (canWrap && nextUsed > maxPrimary + WRAP_EPSILON) {
      currentLine = getPooledFlexLine(lineCount++);
      currentLine.startIndex = i;
      currentLine.endIndex = i + 1;
      currentLine.baseUsed = outerPrimary;
      currentLine.crossSize = outerCross;
      currentLine.hasFlex = itemHasFlex;
    } else {
      currentLine.endIndex = i + 1;
      currentLine.baseUsed = nextUsed;
      if (outerCross > currentLine.crossSize) {
        currentLine.crossSize = outerCross;
      }
      if (itemHasFlex) {
        currentLine.hasFlex = true;
      }
    }
  }
  return lineCount;
}
function resolveLinePrimarySizes(params) {
  const { children, line, innerPrimary, isRow } = params;
  const start = line.startIndex;
  const end = line.endIndex;
  const count = end - start;
  for (let i = start; i < end; i++) {
    const child = children[i];
    RESOLVED_PRIMARY[i] = isRow ? child.width : child.height;
  }
  if (!line.hasFlex || !Number.isFinite(innerPrimary)) {
    return line.baseUsed;
  }
  const initialFree = innerPrimary - line.baseUsed;
  if (Math.abs(initialFree) <= FLEX_EPSILON) {
    return line.baseUsed;
  }
  ensureFrozenFlagsCapacity(end);
  const isGrowing = initialFree > 0;
  for (let i = start; i < end; i++) {
    const child = children[i];
    const factor = isGrowing ? child.flexGrow ?? 0 : child.flexShrink ?? 0;
    frozenFlags$1[i] = factor > 0 ? 0 : 1;
  }
  let remainingFree = initialFree;
  for (let iter = 0; iter < count; iter++) {
    let totalWeight = 0;
    for (let i = start; i < end; i++) {
      if (frozenFlags$1[i] !== 0) {
        continue;
      }
      const child = children[i];
      if (isGrowing) {
        totalWeight += child.flexGrow ?? 0;
      } else {
        const base = RESOLVED_PRIMARY[i];
        const weight = base > 0 ? base : 1;
        totalWeight += (child.flexShrink ?? 0) * weight;
      }
    }
    if (totalWeight <= FLEX_EPSILON || Math.abs(remainingFree) <= FLEX_EPSILON) {
      break;
    }
    let newlyFrozen = false;
    let clampedDelta = 0;
    for (let i = start; i < end; i++) {
      if (frozenFlags$1[i] !== 0) {
        continue;
      }
      const child = children[i];
      const base = RESOLVED_PRIMARY[i];
      const weight = isGrowing ? child.flexGrow ?? 0 : (child.flexShrink ?? 0) * (base > 0 ? base : 1);
      const target = base + remainingFree * (weight / totalWeight);
      const clamped = clampDimension({
        value: target,
        min: isRow ? child.minWidth : child.minHeight,
        max: isRow ? child.maxWidth : child.maxHeight
      });
      if (Math.abs(clamped - target) > FLEX_EPSILON) {
        RESOLVED_PRIMARY[i] = clamped;
        frozenFlags$1[i] = 1;
        clampedDelta += clamped - base;
        newlyFrozen = true;
      }
    }
    if (newlyFrozen) {
      remainingFree -= clampedDelta;
      if (isGrowing && remainingFree <= FLEX_EPSILON || !isGrowing && remainingFree >= -FLEX_EPSILON) {
        break;
      }
      continue;
    }
    for (let i = start; i < end; i++) {
      if (frozenFlags$1[i] !== 0) {
        continue;
      }
      const child = children[i];
      const base = RESOLVED_PRIMARY[i];
      const weight = isGrowing ? child.flexGrow ?? 0 : (child.flexShrink ?? 0) * (base > 0 ? base : 1);
      RESOLVED_PRIMARY[i] = Math.max(
        0,
        base + remainingFree * (weight / totalWeight)
      );
    }
    remainingFree = 0;
    break;
  }
  let deltaUsed = 0;
  for (let i = start; i < end; i++) {
    const base = isRow ? children[i].width : children[i].height;
    deltaUsed += RESOLVED_PRIMARY[i] - base;
  }
  return line.baseUsed + deltaUsed;
}
function layoutFlexLine(params) {
  const {
    children,
    line,
    positions,
    primaryStartPos,
    innerPrimary,
    bandCenter,
    bandSize,
    gap,
    config,
    justifyContent,
    alignItems
  } = params;
  const start = line.startIndex;
  const end = line.endIndex;
  const count = end - start;
  const usedSpace = resolveLinePrimarySizes({
    children,
    line,
    innerPrimary,
    isRow: config.isRow
  });
  const remainingSpace = innerPrimary - usedSpace;
  const shiftStrategy = JUSTIFY_SHIFT_STRATEGIES[justifyContent] ?? JUSTIFY_SHIFT_STRATEGIES[JustifyContent.START];
  const justificationShift = shiftStrategy(remainingSpace) * config.reverse;
  let cursor = primaryStartPos;
  for (let i = start; i < end; i++) {
    const child = children[i];
    const localIndex = i - start;
    const childPrimary = RESOLVED_PRIMARY[i];
    const resolvedMargin = toResolvedSpacing(
      child.margin,
      SCRATCH_CHILD_MARGIN$1
    );
    const marginStart = getPrimaryMarginStart(resolvedMargin, config);
    const marginEnd = getPrimaryMarginEnd(resolvedMargin, config);
    if (localIndex > 0 && gap !== 0) {
      cursor += gap * config.reverse;
    }
    cursor += marginStart * config.reverse;
    let pos = positions.get(child.id);
    if (!pos) {
      pos = { x: 0, y: 0 };
      positions.set(child.id, pos);
    }
    const justifyMargin = computeJustificationMargin({
      justifyContent,
      index: localIndex,
      count,
      remainingSpace,
      reverse: config.reverse
    });
    pos[config.primaryAxis] = cursor + childPrimary / 2 * config.reverse + justificationShift + justifyMargin;
    cursor += config.reverse * (childPrimary + marginEnd);
    const effectiveAlign = child.alignSelf && child.alignSelf !== AlignSelf.AUTO ? child.alignSelf : alignItems;
    const isStretchAlign = effectiveAlign === AlignItems.STRETCH;
    let effectiveWidth = config.isRow ? childPrimary : child.width;
    let effectiveHeight = config.isRow ? child.height : childPrimary;
    let isStretched = false;
    if (isStretchAlign) {
      if (config.isRow && child.hasExplicitHeight === false) {
        const stretched = Math.max(
          0,
          bandSize - resolvedMargin.top - resolvedMargin.bottom
        );
        effectiveHeight = clampDimension({
          value: stretched,
          min: child.minHeight,
          max: child.maxHeight
        });
        isStretched = effectiveHeight >= stretched;
      } else if (!config.isRow && child.hasExplicitWidth === false) {
        const stretched = Math.max(
          0,
          bandSize - resolvedMargin.left - resolvedMargin.right
        );
        effectiveWidth = clampDimension({
          value: stretched,
          min: child.minWidth,
          max: child.maxWidth
        });
        isStretched = effectiveWidth >= stretched;
      }
    }
    const childCrossSize = config.isRow ? effectiveHeight : effectiveWidth;
    const alignStrategy = ALIGN_STRATEGIES[effectiveAlign] ?? ALIGN_STRATEGIES[AlignItems.CENTER];
    pos.width = effectiveWidth;
    pos.height = effectiveHeight;
    pos[config.secondaryAxis] = alignStrategy({
      bandCenter,
      bandSize,
      childCrossSize,
      childMargin: resolvedMargin,
      isRow: config.isRow,
      isStretched
    });
  }
}
function measureWrappedBlockSize(params) {
  const { children, maxPrimary, gap = 0, isRow } = params;
  if (children.length === 0) {
    return { primary: 0, cross: 0 };
  }
  const lineCount = partitionFlexLines({
    children,
    maxPrimary,
    gap,
    isRow,
    allowWrap: true
  });
  let maxLinePrimary = 0;
  let totalCross = 0;
  for (let l = 0; l < lineCount; l++) {
    const line = FLEX_LINE_POOL[l];
    if (line.baseUsed > maxLinePrimary) {
      maxLinePrimary = line.baseUsed;
    }
    totalCross += line.crossSize;
  }
  totalCross += computeGapTotal(lineCount, gap);
  return {
    primary: maxLinePrimary,
    cross: totalCross
  };
}
function computeBlockChildrenLayout(params) {
  const {
    containerWidth,
    containerHeight,
    padding,
    gap = 0,
    contentDirection,
    justifyContent,
    alignItems,
    flexWrap = FlexWrap.NOWRAP,
    children,
    out
  } = params;
  const positions = out ?? /* @__PURE__ */ new Map();
  if (children.length === 0) {
    positions.clear();
    return positions;
  }
  const config = DIRECTION_CONFIGS[contentDirection] ?? DIRECTION_CONFIGS[ContentDirection.COLUMN];
  const pad = toResolvedSpacing(padding, SCRATCH_CONTAINER_PAD$1);
  const innerWidth = containerWidth - pad.left - pad.right;
  const innerHeight = containerHeight - pad.top - pad.bottom;
  const innerPrimary = config.isRow ? innerWidth : innerHeight;
  const innerCross = config.isRow ? innerHeight : innerWidth;
  const primaryStartPos = getPrimaryStartPos({
    containerWidth,
    containerHeight,
    pad,
    config
  });
  const allowWrap = flexWrap !== FlexWrap.NOWRAP;
  const lineCount = partitionFlexLines({
    children,
    maxPrimary: innerPrimary,
    gap,
    isRow: config.isRow,
    allowWrap
  });
  if (!allowWrap) {
    const bandCenter = config.isRow ? (pad.bottom - pad.top) / 2 : (pad.left - pad.right) / 2;
    layoutFlexLine({
      children,
      line: FLEX_LINE_POOL[0],
      positions,
      primaryStartPos,
      innerPrimary,
      bandCenter,
      bandSize: innerCross,
      gap,
      config,
      justifyContent,
      alignItems
    });
  } else {
    const isWrapReverse = flexWrap === FlexWrap.WRAP_REVERSE;
    const crossDir = config.isRow ? isWrapReverse ? 1 : -1 : isWrapReverse ? -1 : 1;
    let crossCursor;
    if (config.isRow) {
      crossCursor = isWrapReverse ? -containerHeight / 2 + pad.bottom : containerHeight / 2 - pad.top;
    } else {
      crossCursor = isWrapReverse ? containerWidth / 2 - pad.right : -containerWidth / 2 + pad.left;
    }
    for (let l = 0; l < lineCount; l++) {
      const line = FLEX_LINE_POOL[l];
      if (l > 0 && gap !== 0) {
        crossCursor += gap * crossDir;
      }
      const bandCenter = crossCursor + line.crossSize / 2 * crossDir;
      layoutFlexLine({
        children,
        line,
        positions,
        primaryStartPos,
        innerPrimary,
        bandCenter,
        bandSize: line.crossSize,
        gap,
        config,
        justifyContent,
        alignItems
      });
      crossCursor += line.crossSize * crossDir;
    }
  }
  if (positions.size > children.length) {
    ACTIVE_CHILD_IDS$1.clear();
    for (let i = 0; i < children.length; i++) {
      ACTIVE_CHILD_IDS$1.add(children[i].id);
    }
    for (const id of positions.keys()) {
      if (!ACTIVE_CHILD_IDS$1.has(id)) {
        positions.delete(id);
      }
    }
    ACTIVE_CHILD_IDS$1.clear();
  }
  return positions;
}
const TRACK_KIND_FIXED = 0;
const TRACK_KIND_AUTO = 1;
const TRACK_KIND_FR = 2;
const FR_EPSILON = 1e-9;
const SCRATCH_CONTAINER_PAD = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0
};
const SCRATCH_CHILD_MARGIN = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0
};
const SCRATCH_PLACEMENT = {
  hasExplicitStart: false,
  start: 0,
  span: 1
};
const SCRATCH_AUTO_TRACK = {
  minKind: TRACK_KIND_AUTO,
  minVal: 0,
  maxKind: TRACK_KIND_AUTO,
  maxVal: 0
};
const COL_TRACK_POOL = [];
const ROW_TRACK_POOL = [];
const PLACED_ITEMS_POOL = [];
const COL_SIZES = [];
const ROW_SIZES = [];
const COL_STARTS = [];
const ROW_STARTS = [];
const ACTIVE_CHILD_IDS = /* @__PURE__ */ new Set();
let occupancyGrid = new Uint8Array(64);
let occupancyScratch = new Uint8Array(64);
let frozenFlags = new Uint8Array(16);
function ensureFrozenCapacity(size) {
  if (frozenFlags.length < size) {
    frozenFlags = new Uint8Array(Math.max(size, frozenFlags.length * 2));
  }
}
function ensureOccupancyCapacity(size) {
  if (occupancyGrid.length < size) {
    const nextLen = Math.max(size, occupancyGrid.length * 2);
    const next = new Uint8Array(nextLen);
    next.set(occupancyGrid);
    occupancyGrid = next;
  }
}
function reStrideOccupancy(params) {
  const { rows, oldCols, newCols } = params;
  const needed = rows * newCols;
  if (occupancyScratch.length < needed) {
    occupancyScratch = new Uint8Array(
      Math.max(needed, occupancyScratch.length * 2)
    );
  }
  occupancyScratch.fill(0, 0, needed);
  for (let r = 0; r < rows; r++) {
    const oldRowOffset = r * oldCols;
    const newRowOffset = r * newCols;
    for (let c = 0; c < oldCols; c++) {
      occupancyScratch[newRowOffset + c] = occupancyGrid[oldRowOffset + c];
    }
  }
  ensureOccupancyCapacity(needed);
  occupancyGrid.fill(0, 0, needed);
  for (let i = 0; i < needed; i++) {
    occupancyGrid[i] = occupancyScratch[i];
  }
}
function getPooledTrack(pool, index) {
  let track = pool[index];
  if (!track) {
    track = {
      minKind: TRACK_KIND_AUTO,
      minVal: 0,
      maxKind: TRACK_KIND_AUTO,
      maxVal: 0
    };
    pool[index] = track;
  }
  return track;
}
function getPooledPlacedItem(index) {
  let item = PLACED_ITEMS_POOL[index];
  if (!item) {
    item = {
      childIndex: 0,
      colStart: 0,
      colSpan: 1,
      rowStart: 0,
      rowSpan: 1,
      hasExplicitCol: false,
      hasExplicitRow: false
    };
    PLACED_ITEMS_POOL[index] = item;
  }
  return item;
}
function parseFrValue(value) {
  if (!value.endsWith("fr")) {
    return 0;
  }
  const parsed = Number.parseFloat(value.slice(0, -2));
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }
  return parsed;
}
function normalizeTrackSize(track, out) {
  if (track === void 0 || track === "auto") {
    out.minKind = TRACK_KIND_AUTO;
    out.minVal = 0;
    out.maxKind = TRACK_KIND_AUTO;
    out.maxVal = 0;
    return;
  }
  if (typeof track === "number") {
    const v = Number.isFinite(track) && track > 0 ? track : 0;
    out.minKind = TRACK_KIND_FIXED;
    out.minVal = v;
    out.maxKind = TRACK_KIND_FIXED;
    out.maxVal = v;
    return;
  }
  if (typeof track === "string") {
    const fr = parseFrValue(track);
    out.minKind = TRACK_KIND_FIXED;
    out.minVal = 0;
    if (fr > 0) {
      out.maxKind = TRACK_KIND_FR;
      out.maxVal = fr;
    } else {
      out.maxKind = TRACK_KIND_FIXED;
      out.maxVal = 0;
    }
    return;
  }
  if (track.min === "auto") {
    out.minKind = TRACK_KIND_AUTO;
    out.minVal = 0;
  } else {
    const minV = Number.isFinite(track.min) && track.min > 0 ? track.min : 0;
    out.minKind = TRACK_KIND_FIXED;
    out.minVal = minV;
  }
  if (track.max === "auto") {
    out.maxKind = TRACK_KIND_AUTO;
    out.maxVal = 0;
  } else if (typeof track.max === "number") {
    const maxV = Number.isFinite(track.max) && track.max > 0 ? track.max : 0;
    out.maxKind = TRACK_KIND_FIXED;
    out.maxVal = out.minKind === TRACK_KIND_FIXED && maxV < out.minVal ? out.minVal : maxV;
  } else {
    const fr = parseFrValue(track.max);
    if (fr > 0) {
      out.maxKind = TRACK_KIND_FR;
      out.maxVal = fr;
    } else {
      out.maxKind = TRACK_KIND_FIXED;
      out.maxVal = out.minKind === TRACK_KIND_FIXED ? out.minVal : 0;
    }
  }
}
function getExplicitTrackCount(template) {
  if (template === void 0) {
    return 0;
  }
  if (typeof template === "number") {
    if (!Number.isFinite(template) || template <= 0) {
      return 0;
    }
    return Math.floor(template);
  }
  return template.length;
}
function materializeTracks(params) {
  const { template, autoTrack, totalCount, pool } = params;
  const explicitCount = getExplicitTrackCount(template);
  normalizeTrackSize(autoTrack, SCRATCH_AUTO_TRACK);
  for (let i = 0; i < totalCount; i++) {
    const target = getPooledTrack(pool, i);
    if (i < explicitCount) {
      if (typeof template === "number") {
        target.minKind = TRACK_KIND_FIXED;
        target.minVal = 0;
        target.maxKind = TRACK_KIND_FR;
        target.maxVal = 1;
      } else if (template !== void 0) {
        normalizeTrackSize(template[i], target);
      }
    } else {
      target.minKind = SCRATCH_AUTO_TRACK.minKind;
      target.minVal = SCRATCH_AUTO_TRACK.minVal;
      target.maxKind = SCRATCH_AUTO_TRACK.maxKind;
      target.maxVal = SCRATCH_AUTO_TRACK.maxVal;
    }
  }
}
function resolvePlacement(value, out) {
  if (value === void 0) {
    out.hasExplicitStart = false;
    out.start = 0;
    out.span = 1;
    return;
  }
  if (typeof value === "number") {
    const line = Number.isFinite(value) ? Math.floor(value) : 1;
    out.hasExplicitStart = true;
    out.start = Math.max(0, line - 1);
    out.span = 1;
    return;
  }
  const hasStart = value.start !== void 0 && Number.isFinite(value.start);
  const hasEnd = value.end !== void 0 && Number.isFinite(value.end);
  const rawSpan = value.span !== void 0 && Number.isFinite(value.span) ? Math.max(1, Math.floor(value.span)) : 1;
  if (hasStart && hasEnd) {
    const s = Math.max(1, Math.floor(value.start));
    const e = Math.floor(value.end);
    out.hasExplicitStart = true;
    out.start = s - 1;
    out.span = Math.max(1, e - s);
    return;
  }
  if (hasStart) {
    const s = Math.max(1, Math.floor(value.start));
    out.hasExplicitStart = true;
    out.start = s - 1;
    out.span = rawSpan;
    return;
  }
  if (hasEnd) {
    const e = Math.max(1, Math.floor(value.end));
    out.hasExplicitStart = true;
    out.start = Math.max(0, e - rawSpan - 1);
    out.span = rawSpan;
    return;
  }
  out.hasExplicitStart = false;
  out.start = 0;
  out.span = rawSpan;
}
function isRectFree(params) {
  const { rowStart, rowSpan, colStart, colSpan, totalRows, totalCols } = params;
  const rowEnd = Math.min(totalRows, rowStart + rowSpan);
  const colEnd = Math.min(totalCols, colStart + colSpan);
  for (let r = rowStart; r < rowEnd; r++) {
    const rowOffset = r * totalCols;
    for (let c = colStart; c < colEnd; c++) {
      if (occupancyGrid[rowOffset + c] !== 0) {
        return false;
      }
    }
  }
  return true;
}
function markRectOccupied(params) {
  const { rowStart, rowSpan, colStart, colSpan, totalCols } = params;
  for (let r = rowStart; r < rowStart + rowSpan; r++) {
    const rowOffset = r * totalCols;
    for (let c = colStart; c < colStart + colSpan; c++) {
      occupancyGrid[rowOffset + c] = 1;
    }
  }
}
function placeGridItems(params) {
  const { children, explicitCols, explicitRows, autoFlow } = params;
  const count = children.length;
  const isRowFlow = autoFlow !== GridAutoFlow.COLUMN;
  let totalCols = isRowFlow ? Math.max(1, explicitCols) : Math.max(explicitCols, count > 0 ? 1 : 0);
  let totalRows = isRowFlow ? Math.max(explicitRows, count > 0 ? 1 : 0) : Math.max(1, explicitRows);
  for (let i = 0; i < count; i++) {
    const child = children[i];
    const item = getPooledPlacedItem(i);
    item.childIndex = i;
    resolvePlacement(child.gridColumn, SCRATCH_PLACEMENT);
    item.hasExplicitCol = SCRATCH_PLACEMENT.hasExplicitStart;
    item.colStart = SCRATCH_PLACEMENT.start;
    item.colSpan = SCRATCH_PLACEMENT.span;
    resolvePlacement(child.gridRow, SCRATCH_PLACEMENT);
    item.hasExplicitRow = SCRATCH_PLACEMENT.hasExplicitStart;
    item.rowStart = SCRATCH_PLACEMENT.start;
    item.rowSpan = SCRATCH_PLACEMENT.span;
    if (item.hasExplicitCol) {
      totalCols = Math.max(totalCols, item.colStart + item.colSpan);
    }
    if (item.hasExplicitRow) {
      totalRows = Math.max(totalRows, item.rowStart + item.rowSpan);
    }
    if (isRowFlow && item.colSpan > totalCols) {
      totalCols = item.colSpan;
    }
    if (!isRowFlow && item.rowSpan > totalRows) {
      totalRows = item.rowSpan;
    }
  }
  const initialCells = totalRows * totalCols;
  ensureOccupancyCapacity(initialCells);
  occupancyGrid.fill(0, 0, initialCells);
  const expandGrid = (nextRows, nextCols) => {
    const targetRows = Math.max(totalRows, nextRows);
    const targetCols = Math.max(totalCols, nextCols);
    if (targetCols !== totalCols) {
      reStrideOccupancy({
        rows: totalRows,
        oldCols: totalCols,
        newCols: targetCols
      });
      totalCols = targetCols;
    }
    if (targetRows > totalRows) {
      const oldCells = totalRows * totalCols;
      const newCells = targetRows * totalCols;
      ensureOccupancyCapacity(newCells);
      occupancyGrid.fill(0, oldCells, newCells);
      totalRows = targetRows;
    }
  };
  for (let i = 0; i < count; i++) {
    const item = PLACED_ITEMS_POOL[i];
    if (item.hasExplicitCol && item.hasExplicitRow) {
      expandGrid(item.rowStart + item.rowSpan, item.colStart + item.colSpan);
      markRectOccupied({
        rowStart: item.rowStart,
        rowSpan: item.rowSpan,
        colStart: item.colStart,
        colSpan: item.colSpan,
        totalCols
      });
    }
  }
  for (let i = 0; i < count; i++) {
    const item = PLACED_ITEMS_POOL[i];
    if (isRowFlow && item.hasExplicitRow && !item.hasExplicitCol) {
      let col = 0;
      while (!isRectFree({
        rowStart: item.rowStart,
        rowSpan: item.rowSpan,
        colStart: col,
        colSpan: item.colSpan,
        totalRows,
        totalCols
      })) {
        col += 1;
      }
      item.colStart = col;
      expandGrid(item.rowStart + item.rowSpan, col + item.colSpan);
      markRectOccupied({
        rowStart: item.rowStart,
        rowSpan: item.rowSpan,
        colStart: col,
        colSpan: item.colSpan,
        totalCols
      });
    } else if (!isRowFlow && item.hasExplicitCol && !item.hasExplicitRow) {
      let row = 0;
      while (!isRectFree({
        rowStart: row,
        rowSpan: item.rowSpan,
        colStart: item.colStart,
        colSpan: item.colSpan,
        totalRows,
        totalCols
      })) {
        row += 1;
      }
      item.rowStart = row;
      expandGrid(row + item.rowSpan, item.colStart + item.colSpan);
      markRectOccupied({
        rowStart: row,
        rowSpan: item.rowSpan,
        colStart: item.colStart,
        colSpan: item.colSpan,
        totalCols
      });
    }
  }
  let cursorRow = 0;
  let cursorCol = 0;
  for (let i = 0; i < count; i++) {
    const item = PLACED_ITEMS_POOL[i];
    if (item.hasExplicitCol && item.hasExplicitRow) {
      continue;
    }
    if (isRowFlow && item.hasExplicitRow) {
      continue;
    }
    if (!isRowFlow && item.hasExplicitCol) {
      continue;
    }
    if (isRowFlow) {
      if (item.hasExplicitCol) {
        let r2 = cursorRow;
        if (item.colStart < cursorCol) {
          r2 += 1;
        }
        while (!isRectFree({
          rowStart: r2,
          rowSpan: item.rowSpan,
          colStart: item.colStart,
          colSpan: item.colSpan,
          totalRows,
          totalCols
        })) {
          r2 += 1;
        }
        item.rowStart = r2;
        expandGrid(r2 + item.rowSpan, item.colStart + item.colSpan);
        markRectOccupied({
          rowStart: r2,
          rowSpan: item.rowSpan,
          colStart: item.colStart,
          colSpan: item.colSpan,
          totalCols
        });
        cursorRow = r2;
        cursorCol = item.colStart + item.colSpan;
        if (cursorCol >= totalCols) {
          cursorRow += 1;
          cursorCol = 0;
        }
        continue;
      }
      let r = cursorRow;
      let c = cursorCol;
      while (true) {
        if (c + item.colSpan > totalCols) {
          r += 1;
          c = 0;
          continue;
        }
        if (isRectFree({
          rowStart: r,
          rowSpan: item.rowSpan,
          colStart: c,
          colSpan: item.colSpan,
          totalRows,
          totalCols
        })) {
          break;
        }
        c += 1;
      }
      item.rowStart = r;
      item.colStart = c;
      expandGrid(r + item.rowSpan, c + item.colSpan);
      markRectOccupied({
        rowStart: r,
        rowSpan: item.rowSpan,
        colStart: c,
        colSpan: item.colSpan,
        totalCols
      });
      cursorRow = r;
      cursorCol = c + item.colSpan;
      if (cursorCol >= totalCols) {
        cursorRow += 1;
        cursorCol = 0;
      }
    } else {
      if (item.hasExplicitRow) {
        let c2 = cursorCol;
        if (item.rowStart < cursorRow) {
          c2 += 1;
        }
        while (!isRectFree({
          rowStart: item.rowStart,
          rowSpan: item.rowSpan,
          colStart: c2,
          colSpan: item.colSpan,
          totalRows,
          totalCols
        })) {
          c2 += 1;
        }
        item.colStart = c2;
        expandGrid(item.rowStart + item.rowSpan, c2 + item.colSpan);
        markRectOccupied({
          rowStart: item.rowStart,
          rowSpan: item.rowSpan,
          colStart: c2,
          colSpan: item.colSpan,
          totalCols
        });
        cursorCol = c2;
        cursorRow = item.rowStart + item.rowSpan;
        if (cursorRow >= totalRows) {
          cursorCol += 1;
          cursorRow = 0;
        }
        continue;
      }
      let r = cursorRow;
      let c = cursorCol;
      while (true) {
        if (r + item.rowSpan > totalRows) {
          c += 1;
          r = 0;
          continue;
        }
        if (isRectFree({
          rowStart: r,
          rowSpan: item.rowSpan,
          colStart: c,
          colSpan: item.colSpan,
          totalRows,
          totalCols
        })) {
          break;
        }
        r += 1;
      }
      item.rowStart = r;
      item.colStart = c;
      expandGrid(r + item.rowSpan, c + item.colSpan);
      markRectOccupied({
        rowStart: r,
        rowSpan: item.rowSpan,
        colStart: c,
        colSpan: item.colSpan,
        totalCols
      });
      cursorCol = c;
      cursorRow = r + item.rowSpan;
      if (cursorRow >= totalRows) {
        cursorCol += 1;
        cursorRow = 0;
      }
    }
  }
  return { totalCols, totalRows };
}
function getItemOuterSize(child, isCol) {
  const margin = toResolvedSpacing(child.margin, SCRATCH_CHILD_MARGIN);
  if (isCol) {
    return child.width + margin.left + margin.right;
  }
  return child.height + margin.top + margin.bottom;
}
function resolveAxisTrackSizes(params) {
  const {
    tracks,
    trackCount,
    sizesOut,
    children,
    itemCount,
    available,
    gap,
    isCol
  } = params;
  sizesOut.length = trackCount;
  for (let t = 0; t < trackCount; t++) {
    const track = tracks[t];
    sizesOut[t] = track.minKind === TRACK_KIND_FIXED ? track.minVal : 0;
  }
  for (let i = 0; i < itemCount; i++) {
    const item = PLACED_ITEMS_POOL[i];
    const span = isCol ? item.colSpan : item.rowSpan;
    if (span !== 1) {
      continue;
    }
    const start = isCol ? item.colStart : item.rowStart;
    const track = tracks[start];
    if (track.minKind !== TRACK_KIND_AUTO && track.maxKind !== TRACK_KIND_AUTO) {
      continue;
    }
    const outer = getItemOuterSize(children[item.childIndex], isCol);
    if (outer > sizesOut[start]) {
      sizesOut[start] = outer;
    }
    if (track.maxKind === TRACK_KIND_FIXED && sizesOut[start] > track.maxVal) {
      sizesOut[start] = track.maxVal;
    }
    if (track.minKind === TRACK_KIND_FIXED && sizesOut[start] < track.minVal) {
      sizesOut[start] = track.minVal;
    }
  }
  for (let i = 0; i < itemCount; i++) {
    const item = PLACED_ITEMS_POOL[i];
    const span = isCol ? item.colSpan : item.rowSpan;
    if (span <= 1) {
      continue;
    }
    const start = isCol ? item.colStart : item.rowStart;
    const end = start + span;
    const outer = getItemOuterSize(children[item.childIndex], isCol);
    let currentSpanSize = computeGapTotal(span, gap);
    let autoCount = 0;
    let frCount = 0;
    for (let t = start; t < end; t++) {
      const track = tracks[t];
      currentSpanSize += sizesOut[t];
      if (track.minKind === TRACK_KIND_AUTO || track.maxKind === TRACK_KIND_AUTO) {
        autoCount += 1;
      } else if (track.maxKind === TRACK_KIND_FR) {
        frCount += 1;
      }
    }
    const deficit = outer - currentSpanSize;
    if (deficit <= FR_EPSILON) {
      continue;
    }
    if (autoCount > 0) {
      const share = deficit / autoCount;
      for (let t = start; t < end; t++) {
        const track = tracks[t];
        if (track.minKind === TRACK_KIND_AUTO || track.maxKind === TRACK_KIND_AUTO) {
          let next = sizesOut[t] + share;
          if (track.maxKind === TRACK_KIND_FIXED && next > track.maxVal) {
            next = track.maxVal;
          }
          sizesOut[t] = next;
        }
      }
    } else if (frCount > 0 && !Number.isFinite(available)) {
      const share = deficit / frCount;
      for (let t = start; t < end; t++) {
        if (tracks[t].maxKind === TRACK_KIND_FR) {
          sizesOut[t] += share;
        }
      }
    }
  }
  let hasFr = false;
  for (let t = 0; t < trackCount; t++) {
    if (tracks[t].maxKind === TRACK_KIND_FR) {
      hasFr = true;
      break;
    }
  }
  if (!hasFr) {
    return;
  }
  if (Number.isFinite(available)) {
    ensureFrozenCapacity(trackCount);
    let frozenUsed = computeGapTotal(trackCount, gap);
    for (let t = 0; t < trackCount; t++) {
      if (tracks[t].maxKind === TRACK_KIND_FR) {
        frozenFlags[t] = 0;
      } else {
        frozenFlags[t] = 1;
        frozenUsed += sizesOut[t];
      }
    }
    let remaining = Math.max(0, available - frozenUsed);
    for (let iter = 0; iter < trackCount; iter++) {
      let totalFr = 0;
      for (let t = 0; t < trackCount; t++) {
        if (frozenFlags[t] === 0) {
          totalFr += tracks[t].maxVal;
        }
      }
      if (totalFr <= FR_EPSILON || remaining <= FR_EPSILON) {
        break;
      }
      let newlyFrozen = false;
      for (let t = 0; t < trackCount; t++) {
        if (frozenFlags[t] !== 0) {
          continue;
        }
        const share = remaining * (tracks[t].maxVal / totalFr);
        if (share < sizesOut[t] - FR_EPSILON) {
          frozenFlags[t] = 1;
          remaining = Math.max(0, remaining - sizesOut[t]);
          newlyFrozen = true;
        }
      }
      if (newlyFrozen) {
        continue;
      }
      for (let t = 0; t < trackCount; t++) {
        if (frozenFlags[t] === 0) {
          sizesOut[t] = remaining * (tracks[t].maxVal / totalFr);
        }
      }
      break;
    }
    return;
  }
  let frUnit = 0;
  for (let i = 0; i < itemCount; i++) {
    const item = PLACED_ITEMS_POOL[i];
    const start = isCol ? item.colStart : item.rowStart;
    const span = isCol ? item.colSpan : item.rowSpan;
    const end = start + span;
    let spanFr = 0;
    let nonFrSize = computeGapTotal(span, gap);
    for (let t = start; t < end; t++) {
      if (tracks[t].maxKind === TRACK_KIND_FR) {
        spanFr += tracks[t].maxVal;
      } else {
        nonFrSize += sizesOut[t];
      }
    }
    if (spanFr <= FR_EPSILON) {
      continue;
    }
    const outer = getItemOuterSize(children[item.childIndex], isCol);
    const needed = Math.max(0, outer - nonFrSize);
    const candidate = needed / spanFr;
    if (candidate > frUnit) {
      frUnit = candidate;
    }
  }
  for (let t = 0; t < trackCount; t++) {
    if (tracks[t].maxKind === TRACK_KIND_FR) {
      const target = frUnit * tracks[t].maxVal;
      if (target > sizesOut[t]) {
        sizesOut[t] = target;
      }
    }
  }
}
function computeAxisTrackStarts(params) {
  const {
    sizes,
    count,
    startsOut,
    edgeStart,
    direction,
    innerSize,
    gap,
    distribution
  } = params;
  startsOut.length = count;
  if (count === 0) {
    return;
  }
  let used = computeGapTotal(count, gap);
  for (let i = 0; i < count; i++) {
    used += sizes[i];
  }
  const remaining = innerSize - used;
  let startOffset = 0;
  let extraStep = 0;
  if (distribution === JustifyContent.CENTER) {
    startOffset = remaining / 2;
  } else if (distribution === JustifyContent.END) {
    startOffset = remaining;
  } else if (remaining > 0) {
    if (distribution === JustifyContent.SPACE_BETWEEN && count > 1) {
      extraStep = remaining / (count - 1);
    } else if (distribution === JustifyContent.SPACE_EVENLY) {
      extraStep = remaining / (count + 1);
      startOffset = extraStep;
    } else if (distribution === JustifyContent.SPACE_AROUND) {
      extraStep = remaining / count;
      startOffset = extraStep / 2;
    }
  }
  let cursor = edgeStart + startOffset * direction;
  for (let i = 0; i < count; i++) {
    startsOut[i] = cursor;
    cursor += (sizes[i] + gap + extraStep) * direction;
  }
}
function measureGridSize(params) {
  const {
    availableWidth,
    availableHeight,
    columnGap = 0,
    rowGap = 0,
    gridTemplateColumns,
    gridTemplateRows,
    gridAutoColumns,
    gridAutoRows,
    gridAutoFlow = GridAutoFlow.ROW,
    children
  } = params;
  const colGap = Math.max(0, columnGap);
  const rGap = Math.max(0, rowGap);
  const explicitCols = getExplicitTrackCount(gridTemplateColumns);
  const explicitRows = getExplicitTrackCount(gridTemplateRows);
  if (children.length === 0) {
    let fixedWidth = 0;
    if (explicitCols > 0) {
      materializeTracks({
        template: gridTemplateColumns,
        autoTrack: gridAutoColumns,
        totalCount: explicitCols,
        pool: COL_TRACK_POOL
      });
      let hasAnyFixed = false;
      for (let c = 0; c < explicitCols; c++) {
        if (COL_TRACK_POOL[c].minKind === TRACK_KIND_FIXED) {
          fixedWidth += COL_TRACK_POOL[c].minVal;
          if (COL_TRACK_POOL[c].minVal > 0) {
            hasAnyFixed = true;
          }
        }
      }
      if (hasAnyFixed) {
        fixedWidth += computeGapTotal(explicitCols, colGap);
      }
    }
    let fixedHeight = 0;
    if (explicitRows > 0) {
      materializeTracks({
        template: gridTemplateRows,
        autoTrack: gridAutoRows,
        totalCount: explicitRows,
        pool: ROW_TRACK_POOL
      });
      let hasAnyFixed = false;
      for (let r = 0; r < explicitRows; r++) {
        if (ROW_TRACK_POOL[r].minKind === TRACK_KIND_FIXED) {
          fixedHeight += ROW_TRACK_POOL[r].minVal;
          if (ROW_TRACK_POOL[r].minVal > 0) {
            hasAnyFixed = true;
          }
        }
      }
      if (hasAnyFixed) {
        fixedHeight += computeGapTotal(explicitRows, rGap);
      }
    }
    return { width: fixedWidth, height: fixedHeight };
  }
  const { totalCols, totalRows } = placeGridItems({
    children,
    explicitCols,
    explicitRows,
    autoFlow: gridAutoFlow
  });
  materializeTracks({
    template: gridTemplateColumns,
    autoTrack: gridAutoColumns,
    totalCount: totalCols,
    pool: COL_TRACK_POOL
  });
  materializeTracks({
    template: gridTemplateRows,
    autoTrack: gridAutoRows,
    totalCount: totalRows,
    pool: ROW_TRACK_POOL
  });
  resolveAxisTrackSizes({
    tracks: COL_TRACK_POOL,
    trackCount: totalCols,
    sizesOut: COL_SIZES,
    children,
    itemCount: children.length,
    available: availableWidth,
    gap: colGap,
    isCol: true
  });
  resolveAxisTrackSizes({
    tracks: ROW_TRACK_POOL,
    trackCount: totalRows,
    sizesOut: ROW_SIZES,
    children,
    itemCount: children.length,
    available: availableHeight,
    gap: rGap,
    isCol: false
  });
  let totalWidth = computeGapTotal(totalCols, colGap);
  for (let c = 0; c < totalCols; c++) {
    totalWidth += COL_SIZES[c];
  }
  let totalHeight = computeGapTotal(totalRows, rGap);
  for (let r = 0; r < totalRows; r++) {
    totalHeight += ROW_SIZES[r];
  }
  return { width: totalWidth, height: totalHeight };
}
function computeGridChildrenLayout(params) {
  const {
    containerWidth,
    containerHeight,
    padding,
    columnGap = 0,
    rowGap = 0,
    gridTemplateColumns,
    gridTemplateRows,
    gridAutoColumns,
    gridAutoRows,
    gridAutoFlow = GridAutoFlow.ROW,
    justifyContent = JustifyContent.START,
    alignContent = AlignContent.START,
    justifyItems = JustifyItems.STRETCH,
    alignItems = AlignItems.STRETCH,
    children,
    out
  } = params;
  const positions = out ?? /* @__PURE__ */ new Map();
  if (children.length === 0) {
    positions.clear();
    return positions;
  }
  const pad = toResolvedSpacing(padding, SCRATCH_CONTAINER_PAD);
  const innerWidth = Math.max(0, containerWidth - pad.left - pad.right);
  const innerHeight = Math.max(0, containerHeight - pad.top - pad.bottom);
  const colGap = Math.max(0, columnGap);
  const rGap = Math.max(0, rowGap);
  const explicitCols = getExplicitTrackCount(gridTemplateColumns);
  const explicitRows = getExplicitTrackCount(gridTemplateRows);
  const { totalCols, totalRows } = placeGridItems({
    children,
    explicitCols,
    explicitRows,
    autoFlow: gridAutoFlow
  });
  materializeTracks({
    template: gridTemplateColumns,
    autoTrack: gridAutoColumns,
    totalCount: totalCols,
    pool: COL_TRACK_POOL
  });
  materializeTracks({
    template: gridTemplateRows,
    autoTrack: gridAutoRows,
    totalCount: totalRows,
    pool: ROW_TRACK_POOL
  });
  resolveAxisTrackSizes({
    tracks: COL_TRACK_POOL,
    trackCount: totalCols,
    sizesOut: COL_SIZES,
    children,
    itemCount: children.length,
    available: innerWidth,
    gap: colGap,
    isCol: true
  });
  resolveAxisTrackSizes({
    tracks: ROW_TRACK_POOL,
    trackCount: totalRows,
    sizesOut: ROW_SIZES,
    children,
    itemCount: children.length,
    available: innerHeight,
    gap: rGap,
    isCol: false
  });
  computeAxisTrackStarts({
    sizes: COL_SIZES,
    count: totalCols,
    startsOut: COL_STARTS,
    edgeStart: -containerWidth / 2 + pad.left,
    direction: 1,
    innerSize: innerWidth,
    gap: colGap,
    distribution: justifyContent
  });
  computeAxisTrackStarts({
    sizes: ROW_SIZES,
    count: totalRows,
    startsOut: ROW_STARTS,
    edgeStart: containerHeight / 2 - pad.top,
    direction: -1,
    innerSize: innerHeight,
    gap: rGap,
    distribution: alignContent
  });
  ACTIVE_CHILD_IDS.clear();
  for (let i = 0; i < children.length; i++) {
    const item = PLACED_ITEMS_POOL[i];
    const child = children[item.childIndex];
    const margin = toResolvedSpacing(child.margin, SCRATCH_CHILD_MARGIN);
    const c0 = item.colStart;
    const c1 = c0 + item.colSpan - 1;
    const r0 = item.rowStart;
    const r1 = r0 + item.rowSpan - 1;
    const cellLeft = COL_STARTS[c0];
    const cellRight = COL_STARTS[c1] + COL_SIZES[c1];
    const cellWidth = Math.max(0, cellRight - cellLeft);
    const cellTop = ROW_STARTS[r0];
    const cellBottom = ROW_STARTS[r1] - ROW_SIZES[r1];
    const cellHeight = Math.max(0, cellTop - cellBottom);
    const effJustify = child.justifySelf && child.justifySelf !== JustifySelf.AUTO ? child.justifySelf : justifyItems;
    const effAlign = child.alignSelf && child.alignSelf !== AlignSelf.AUTO ? child.alignSelf : alignItems;
    let effectiveWidth = child.width;
    let isStretchedX = false;
    if (effJustify === JustifyItems.STRETCH && child.hasExplicitWidth === false) {
      const stretched = Math.max(0, cellWidth - margin.left - margin.right);
      effectiveWidth = clampDimension({
        value: stretched,
        min: child.minWidth,
        max: child.maxWidth
      });
      isStretchedX = effectiveWidth >= stretched - FR_EPSILON;
    }
    let effectiveHeight = child.height;
    let isStretchedY = false;
    if (effAlign === AlignItems.STRETCH && child.hasExplicitHeight === false) {
      const stretched = Math.max(0, cellHeight - margin.top - margin.bottom);
      effectiveHeight = clampDimension({
        value: stretched,
        min: child.minHeight,
        max: child.maxHeight
      });
      isStretchedY = effectiveHeight >= stretched - FR_EPSILON;
    }
    let x;
    if (effJustify === JustifyItems.CENTER || effJustify === JustifyItems.STRETCH && isStretchedX) {
      x = (cellLeft + cellRight) / 2 + (margin.left - margin.right) / 2;
    } else if (effJustify === JustifyItems.END) {
      x = cellRight - margin.right - effectiveWidth / 2;
    } else {
      x = cellLeft + margin.left + effectiveWidth / 2;
    }
    let y;
    if (effAlign === AlignItems.CENTER || effAlign === AlignItems.STRETCH && isStretchedY) {
      y = (cellTop + cellBottom) / 2 + (margin.bottom - margin.top) / 2;
    } else if (effAlign === AlignItems.END) {
      y = cellBottom + margin.bottom + effectiveHeight / 2;
    } else {
      y = cellTop - margin.top - effectiveHeight / 2;
    }
    ACTIVE_CHILD_IDS.add(child.id);
    let pos = positions.get(child.id);
    if (!pos) {
      pos = { x: 0, y: 0 };
      positions.set(child.id, pos);
    }
    pos.x = x;
    pos.y = y;
    pos.width = effectiveWidth;
    pos.height = effectiveHeight;
  }
  for (const existingId of positions.keys()) {
    if (!ACTIVE_CHILD_IDS.has(existingId)) {
      positions.delete(existingId);
    }
  }
  return positions;
}
const LINE_OFFSET_STRATEGIES = {
  [TextAlign.LEFT]: ({ innerWidth }) => -innerWidth / 2,
  [TextAlign.JUSTIFY]: ({ innerWidth }) => -innerWidth / 2,
  [TextAlign.JUSTIFY_LEFT]: ({ innerWidth }) => -innerWidth / 2,
  [TextAlign.RIGHT]: ({ lineWidth, innerWidth }) => -lineWidth + innerWidth / 2,
  [TextAlign.JUSTIFY_RIGHT]: ({ lineWidth, innerWidth }) => -lineWidth + innerWidth / 2,
  [TextAlign.CENTER]: ({ lineWidth }) => -lineWidth / 2,
  [TextAlign.JUSTIFY_CENTER]: ({ lineWidth, innerWidth, isLastLine }) => isLastLine ? -lineWidth / 2 : -innerWidth / 2
};
function applyTextAlign(params) {
  const { lines, alignment, innerWidth } = params;
  const strategy = LINE_OFFSET_STRATEGIES[alignment] ?? LINE_OFFSET_STRATEGIES[TextAlign.CENTER];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const offsetX = strategy({
      lineWidth: line.width,
      innerWidth,
      isLastLine: i === lines.length - 1
    });
    for (const inline of line) {
      inline.offsetX += offsetX;
    }
    line.x = offsetX;
  }
  if (!alignment.startsWith(TextAlign.JUSTIFY)) {
    return;
  }
  const skipLastLine = alignment.includes("-");
  const isRightJustify = alignment === TextAlign.JUSTIFY_RIGHT;
  for (let i = 0; i < lines.length; i++) {
    if (skipLastLine && i === lines.length - 1) {
      continue;
    }
    const line = lines[i];
    const remainingSpace = innerWidth - line.width;
    if (remainingSpace <= 0) {
      continue;
    }
    let validSpaces = 0;
    for (let j = 1; j < line.length - 1; j++) {
      if (line[j].glyph === " ") {
        validSpaces++;
      }
    }
    if (validSpaces === 0) {
      continue;
    }
    const additionalSpace = remainingSpace / validSpaces;
    let incrementalOffsetX = 0;
    if (isRightJustify) {
      for (let j = line.length - 2; j >= 0; j--) {
        const char = line[j];
        char.offsetX -= incrementalOffsetX;
        if (char.glyph === " ") {
          incrementalOffsetX += additionalSpace;
        }
      }
    } else {
      for (let j = 1; j < line.length; j++) {
        const char = line[j];
        char.offsetX += incrementalOffsetX;
        if (char.glyph === " ") {
          incrementalOffsetX += additionalSpace;
        }
      }
    }
  }
}
const LINE_BREAK_EPSILON = 1e-6;
function collapseWhitespaceOnString(rawText, whiteSpace) {
  if (whiteSpace === Whitespace.NOWRAP || whiteSpace === Whitespace.NORMAL) {
    return rawText.replace(/[ \t\n]+/g, " ");
  }
  if (whiteSpace === Whitespace.PRE_LINE) {
    return rawText.replace(/([ \t])+/g, " ").replace(/([ ])+\n/g, "\n").replace(/\n([ ])+/g, "\n");
  }
  return rawText;
}
function newlineBreakability(whiteSpace) {
  if (whiteSpace === Whitespace.PRE || whiteSpace === Whitespace.PRE_LINE || whiteSpace === Whitespace.PRE_WRAP) {
    return LineBreakKind.MANDATORY;
  }
  return null;
}
function distanceToNextBreak(params) {
  const { children, startChildIndex, startGlyphIndex, innerWidth } = params;
  let distance = 0;
  let visualEnd = 0;
  for (let c = startChildIndex; c < children.length; c++) {
    const child = children[c];
    if (!child.inlines) {
      continue;
    }
    if (c > startChildIndex && child.isInlineBlock) {
      return visualEnd;
    }
    const letterSpacing = child.isText ? child.letterSpacing * child.fontSize : 0;
    const firstIndex = c === startChildIndex ? startGlyphIndex : 0;
    for (let i = firstIndex; i < child.inlines.length; i++) {
      const inline = child.inlines[i];
      if (inline.lineBreak) {
        return visualEnd;
      }
      const xoffset = inline.xoffset ?? 0;
      const xadvance = inline.xadvance ?? inline.width;
      const kerning = inline.kerning ?? 0;
      visualEnd = distance + xoffset + kerning + inline.width;
      distance += xadvance + kerning + letterSpacing;
      if (visualEnd > innerWidth + LINE_BREAK_EPSILON) {
        return visualEnd;
      }
    }
  }
  return visualEnd;
}
function shouldBreak(params) {
  const {
    children,
    childIndex,
    glyphIndex,
    lastInlineOffset,
    innerWidth,
    prevInline,
    prevBreakOn,
    prevIsInlineBlock
  } = params;
  const child = children[childIndex];
  const inlines = child.inlines;
  if (!inlines) {
    return false;
  }
  const inline = inlines[glyphIndex];
  if (child.whiteSpace === Whitespace.PRE) {
    return inline.lineBreak === LineBreakKind.MANDATORY;
  }
  if (child.whiteSpace === Whitespace.NOWRAP) {
    return false;
  }
  if (inline.lineBreak === LineBreakKind.MANDATORY) {
    return true;
  }
  const kerning = inline.kerning ?? 0;
  const xoffset = inline.xoffset ?? 0;
  if (lastInlineOffset > 0 && lastInlineOffset + xoffset + kerning + inline.width > innerWidth + LINE_BREAK_EPSILON) {
    return true;
  }
  if (child.isInlineBlock || lastInlineOffset <= 0) {
    return false;
  }
  const canBreakBefore = prevIsInlineBlock || Boolean((prevInline == null ? void 0 : prevInline.glyph) && prevBreakOn.includes(prevInline.glyph));
  if (!canBreakBefore) {
    return false;
  }
  const nextBreak = distanceToNextBreak({
    children,
    startChildIndex: childIndex,
    startGlyphIndex: glyphIndex,
    innerWidth
  });
  return lastInlineOffset + nextBreak > innerWidth + LINE_BREAK_EPSILON;
}
function collapseLeftInlines(inlines, targetInline) {
  if (!targetInline) {
    return;
  }
  for (const inline of inlines) {
    inline.width = 0;
    inline.height = 0;
    inline.offsetX = targetInline.offsetX;
  }
}
function collapseRightInlines(inlines, targetInline) {
  if (!targetInline) {
    return;
  }
  for (const inline of inlines) {
    inline.width = 0;
    inline.height = 0;
    inline.offsetX = targetInline.offsetX + targetInline.width;
  }
}
function collapseWhitespaceOnInlines(line, whiteSpace) {
  const firstInline = line[0];
  const lastInline = line[line.length - 1];
  if (whiteSpace === Whitespace.PRE) {
    return firstInline.offsetX;
  }
  if (whiteSpace === Whitespace.PRE_WRAP) {
    if (firstInline.glyph === "\n" && line.length > 1) {
      collapseLeftInlines([firstInline], line[1]);
    }
    if (lastInline.glyph === "\n" && line.length > 1) {
      collapseRightInlines([lastInline], line[line.length - 2]);
    }
    return firstInline.offsetX;
  }
  const leftToCollapse = [];
  let leftTarget;
  for (let i = 0; i < line.length; i++) {
    const inline = line[i];
    if (inline.glyph && inline.glyph in WHITE_CHARS && line.length > i) {
      leftToCollapse.push(inline);
      leftTarget = line[i + 1];
      continue;
    }
    break;
  }
  collapseLeftInlines(leftToCollapse, leftTarget);
  const rightToCollapse = [];
  let rightTarget;
  for (let i = line.length - 1; i > 0; i--) {
    const inline = line[i];
    if (inline.glyph && inline.glyph in WHITE_CHARS) {
      rightToCollapse.push(inline);
      rightTarget = line[i - 1];
      continue;
    }
    break;
  }
  collapseRightInlines(rightToCollapse, rightTarget);
  return firstInline.offsetX;
}
function createEmptyLine() {
  const line = [];
  line.lineHeight = 0;
  line.lineBase = 0;
  line.width = 0;
  line.height = 0;
  line.x = 0;
  line.y = 0;
  return line;
}
function createLinesResult(interLine) {
  const lines = [createEmptyLine()];
  lines.width = 0;
  lines.height = 0;
  lines.interLine = interLine;
  return lines;
}
const VERTICAL_ALIGN_STRATEGIES = {
  [VerticalAlign.TOP]: ({ lineOffsetY, itemHeight }) => lineOffsetY - itemHeight,
  [VerticalAlign.MIDDLE]: ({ lineOffsetY, lineHeight, itemHeight }) => lineOffsetY - (lineHeight + itemHeight) / 2,
  [VerticalAlign.BOTTOM]: ({ lineOffsetY, lineHeight }) => lineOffsetY - lineHeight,
  [VerticalAlign.BASELINE]: ({ lineOffsetY, lineBase }) => lineOffsetY - lineBase
};
function computeLineWidth(line) {
  const firstInline = line[0];
  const lastInline = line[line.length - 1];
  return lastInline.offsetX + lastInline.width + firstInline.offsetX;
}
function computeInlineLines(params) {
  const { innerWidth, interLine, whiteSpace, children } = params;
  const lines = createLinesResult(interLine);
  let lastInlineOffset = 0;
  let lineFirstOffsetX = 0;
  let lineHasNonWhitespace = false;
  let prevInline;
  let prevBreakOn = "";
  let prevIsInlineBlock = false;
  for (let childIndex = 0; childIndex < children.length; childIndex++) {
    const child = children[childIndex];
    if (!child.inlines) {
      continue;
    }
    const letterSpacing = child.isText ? child.letterSpacing * child.fontSize : 0;
    for (let i = 0; i < child.inlines.length; i++) {
      const inline = child.inlines[i];
      const kerning = inline.kerning ?? 0;
      const xoffset = inline.xoffset ?? 0;
      const xadvance = inline.xadvance ?? inline.width;
      const effectiveOffset = lineHasNonWhitespace ? Math.max(0, lastInlineOffset - lineFirstOffsetX) : 0;
      const mustBreak = shouldBreak({
        children,
        childIndex,
        glyphIndex: i,
        lastInlineOffset: effectiveOffset,
        innerWidth,
        prevInline,
        prevBreakOn,
        prevIsInlineBlock
      });
      if (mustBreak) {
        const nextLine = createEmptyLine();
        nextLine.push(inline);
        lines.push(nextLine);
        inline.offsetX = xoffset;
        lineHasNonWhitespace = inline.width > 0;
        lineFirstOffsetX = lineHasNonWhitespace ? xoffset : 0;
        lastInlineOffset = inline.width === 0 ? 0 : xadvance + letterSpacing;
      } else {
        lines[lines.length - 1].push(inline);
        inline.offsetX = lastInlineOffset + xoffset + kerning;
        if (!lineHasNonWhitespace && inline.width > 0) {
          lineHasNonWhitespace = true;
          lineFirstOffsetX = inline.offsetX;
        }
        lastInlineOffset = lastInlineOffset + xadvance + kerning + letterSpacing;
      }
      prevInline = inline;
      prevBreakOn = child.breakOn;
      prevIsInlineBlock = child.isInlineBlock;
    }
  }
  let maxWidth = 0;
  let totalHeight = 0;
  let lineOffsetY = -interLine / 2;
  for (const line of lines) {
    let lineHeight = 0;
    let lineBase = 0;
    for (const inline of line) {
      const charHeight = inline.lineHeight ?? inline.height;
      const charBase = inline.lineBase ?? inline.height;
      if (charHeight > lineHeight) {
        lineHeight = charHeight;
      }
      if (charBase > lineBase) {
        lineBase = charBase;
      }
    }
    line.lineHeight = lineHeight;
    line.lineBase = lineBase;
    line.width = 0;
    line.height = lineHeight;
    if (line.length > 0) {
      const whiteSpaceOffset = collapseWhitespaceOnInlines(line, whiteSpace);
      for (const inline of line) {
        inline.offsetX -= whiteSpaceOffset;
      }
      line.width = computeLineWidth(line);
      if (line.width > maxWidth) {
        maxWidth = line.width;
      }
      for (const inline of line) {
        if (inline.verticalAlign !== void 0) {
          const alignStrategy = VERTICAL_ALIGN_STRATEGIES[inline.verticalAlign] ?? VERTICAL_ALIGN_STRATEGIES[VerticalAlign.TOP];
          inline.offsetY = alignStrategy({
            lineOffsetY,
            lineHeight: line.lineHeight,
            lineBase: line.lineBase,
            itemHeight: inline.height
          });
          continue;
        }
        inline.offsetY = lineOffsetY - inline.height - inline.anchor;
        if (inline.lineHeight !== void 0 && inline.lineBase !== void 0 && inline.lineHeight < line.lineHeight) {
          inline.offsetY -= line.lineBase - inline.lineBase;
        }
      }
      line.y = lineOffsetY;
      totalHeight += line.lineHeight + interLine;
      lineOffsetY -= line.lineHeight + interLine;
    }
  }
  lines.height = totalHeight;
  lines.width = maxWidth;
  return lines;
}
const VERTICAL_JUSTIFY_STRATEGIES = {
  [JustifyContent.START]: ({ innerHeight }) => innerHeight / 2,
  [JustifyContent.END]: ({ innerHeight, textHeight }) => textHeight - innerHeight / 2,
  [JustifyContent.CENTER]: ({ textHeight }) => textHeight / 2,
  [JustifyContent.SPACE_BETWEEN]: ({ innerHeight }) => innerHeight / 2,
  [JustifyContent.SPACE_AROUND]: ({ innerHeight }) => innerHeight / 2,
  [JustifyContent.SPACE_EVENLY]: ({ innerHeight }) => innerHeight / 2
};
function computeInlinesLayout(params) {
  const {
    innerWidth,
    innerHeight,
    interLine,
    justifyContent,
    textAlign,
    whiteSpace,
    children
  } = params;
  const lines = computeInlineLines({
    innerWidth,
    interLine,
    whiteSpace,
    children
  });
  const textHeight = Math.abs(lines.height);
  const justifyStrategy = VERTICAL_JUSTIFY_STRATEGIES[justifyContent] ?? VERTICAL_JUSTIFY_STRATEGIES[JustifyContent.START];
  const justificationOffset = justifyStrategy({ innerHeight, textHeight });
  for (const line of lines) {
    line.y += justificationOffset;
    for (const inline of line) {
      inline.offsetY += justificationOffset;
    }
  }
  applyTextAlign({
    lines,
    alignment: textAlign,
    innerWidth
  });
  return lines;
}
function computeBestFit(params) {
  const {
    mode,
    innerWidth,
    innerHeight,
    initialMultiplier,
    measureSize,
    resetToBaseSize
  } = params;
  if (mode === BestFit.NONE || innerWidth <= 0 || innerHeight <= 0) {
    return;
  }
  const canGrow = mode === BestFit.GROW || mode === BestFit.AUTO;
  const canShrink = mode === BestFit.SHRINK || mode === BestFit.AUTO;
  const heightTol = Math.max(
    BEST_FIT_MIN_TOLERANCE,
    innerHeight * BEST_FIT_RELATIVE_TOLERANCE
  );
  let minMultiplier = canShrink ? BEST_FIT_MIN_SHRINK_MULTIPLIER : BEST_FIT_INITIAL_MULTIPLIER;
  let maxMultiplier = canGrow ? Math.max(BEST_FIT_MAX_INITIAL_MULTIPLIER, initialMultiplier) : BEST_FIT_INITIAL_MULTIPLIER;
  let multiplier = canGrow ? Math.max(initialMultiplier, minMultiplier) : Math.min(Math.max(initialMultiplier, minMultiplier), maxMultiplier);
  let hasUpperBound = !canGrow;
  let bestValidMultiplier = null;
  let lastAppliedMultiplier = multiplier;
  let wasReset = false;
  let iterations = 1;
  do {
    const measured = measureSize(multiplier);
    if (measured.width <= 0 && measured.height <= 0) {
      resetToBaseSize();
      wasReset = true;
      break;
    }
    const fits = measured.height <= innerHeight && measured.width <= innerWidth;
    lastAppliedMultiplier = multiplier;
    if (!fits) {
      if (!canShrink && multiplier <= minMultiplier) {
        resetToBaseSize();
        wasReset = true;
        break;
      }
      hasUpperBound = true;
      maxMultiplier = multiplier;
      multiplier = (minMultiplier + maxMultiplier) / 2;
    } else {
      bestValidMultiplier = multiplier;
      if (!canGrow && multiplier >= maxMultiplier) {
        resetToBaseSize();
        wasReset = true;
        break;
      }
      const closeToHeight = innerHeight - measured.height <= heightTol;
      const multiplierTol = Math.max(
        BEST_FIT_MIN_TOLERANCE,
        multiplier * BEST_FIT_RELATIVE_TOLERANCE
      );
      const intervalConverged = hasUpperBound && maxMultiplier - minMultiplier <= multiplierTol;
      if (closeToHeight || intervalConverged) {
        break;
      }
      minMultiplier = multiplier;
      if (!hasUpperBound) {
        maxMultiplier = Math.max(maxMultiplier, multiplier * 2);
        multiplier = maxMultiplier;
      } else {
        multiplier = (minMultiplier + maxMultiplier) / 2;
      }
    }
  } while (++iterations <= BEST_FIT_MAX_ITERATIONS);
  if (!wasReset) {
    if (bestValidMultiplier !== null) {
      if (lastAppliedMultiplier !== bestValidMultiplier) {
        measureSize(bestValidMultiplier);
      }
    } else if (!canShrink) {
      resetToBaseSize();
    }
  }
}
let sharedFrameGeometry = null;
function getSharedFrameGeometry() {
  if (!sharedFrameGeometry) {
    sharedFrameGeometry = new PlaneGeometry(1, 1);
    sharedFrameGeometry.userData.isSharedGeometry = true;
  }
  return sharedFrameGeometry;
}
function isSharedGeometry(geometry) {
  var _a;
  const candidate = geometry;
  return Boolean((_a = candidate == null ? void 0 : candidate.userData) == null ? void 0 : _a.isSharedGeometry);
}
function disposeSharedFrameGeometry() {
  if (sharedFrameGeometry) {
    sharedFrameGeometry.dispose();
    sharedFrameGeometry = null;
  }
}
class Frame extends Mesh {
  constructor(material) {
    super(getSharedFrameGeometry(), material);
    this.castShadow = true;
    this.receiveShadow = true;
    this.name = FRAME_MESH_NAME;
  }
}
const DEFAULT_TEXTURE_SIZE = 1;
const DEFAULT_FILL_COLOR = "#ffffff";
const WHITE_PIXEL_RGBA = new Uint8Array([255, 255, 255, 255]);
let cachedDefaultTexture = null;
function getDefaultTexture() {
  if (cachedDefaultTexture) {
    return cachedDefaultTexture;
  }
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.canvas.width = DEFAULT_TEXTURE_SIZE;
      ctx.canvas.height = DEFAULT_TEXTURE_SIZE;
      ctx.fillStyle = DEFAULT_FILL_COLOR;
      ctx.fillRect(0, 0, DEFAULT_TEXTURE_SIZE, DEFAULT_TEXTURE_SIZE);
      const texture = new CanvasTexture(ctx.canvas);
      texture.isDefault = true;
      cachedDefaultTexture = texture;
      return texture;
    }
  }
  const fallback = new DataTexture(
    WHITE_PIXEL_RGBA,
    DEFAULT_TEXTURE_SIZE,
    DEFAULT_TEXTURE_SIZE,
    RGBAFormat
  );
  fallback.needsUpdate = true;
  fallback.isDefault = true;
  cachedDefaultTexture = fallback;
  return fallback;
}
const BACKGROUND_VERTEX_SHADER = `
varying vec2 vUv;

#include <clipping_planes_pars_vertex>

void main() {
 vUv = uv;
 vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
 gl_Position = projectionMatrix * mvPosition;

 #include <clipping_planes_vertex>
}
`;
const BACKGROUND_FRAGMENT_SHADER = `
uniform sampler2D u_texture;
uniform vec3 u_color;
uniform float u_opacity;

uniform float u_borderRadiusTopLeft;
uniform float u_borderRadiusTopRight;
uniform float u_borderRadiusBottomLeft;
uniform float u_borderRadiusBottomRight;
uniform float u_borderWidth;
uniform vec3 u_borderColor;
uniform float u_borderOpacity;
uniform vec2 u_size;
uniform vec2 u_tSize;
uniform int u_backgroundMapping;
uniform bool u_decodeTextureSRGB;
uniform bool u_useGradient;
uniform vec3 u_gradientColorA;
uniform vec3 u_gradientColorB;
uniform float u_gradientAngle;

varying vec2 vUv;

#include <clipping_planes_pars_fragment>

float getEdgeDist() {
 vec2 ndc = vec2( vUv.x * 2.0 - 1.0, vUv.y * 2.0 - 1.0 );
 vec2 planeSpaceCoord = vec2( u_size.x * 0.5 * ndc.x, u_size.y * 0.5 * ndc.y );
 vec2 corner = u_size * 0.5;
 float maxRadius = min( corner.x, corner.y );
 vec2 offsetCorner = corner - abs( planeSpaceCoord );
 float innerRadDist = min( offsetCorner.x, offsetCorner.y ) * -1.0;

 if (vUv.x < 0.5 && vUv.y >= 0.5) {
    float r = min( u_borderRadiusTopLeft, maxRadius );
    float roundedDist = length( max( abs( planeSpaceCoord ) - corner + r, 0.0 ) ) - r;
    float s = step( innerRadDist * -1.0, r );
    return mix( innerRadDist, roundedDist, s );
 }

 if (vUv.x >= 0.5 && vUv.y >= 0.5) {
    float r = min( u_borderRadiusTopRight, maxRadius );
    float roundedDist = length( max( abs( planeSpaceCoord ) - corner + r, 0.0 ) ) - r;
    float s = step( innerRadDist * -1.0, r );
    return mix( innerRadDist, roundedDist, s );
 }

 if (vUv.x >= 0.5 && vUv.y < 0.5) {
    float r = min( u_borderRadiusBottomRight, maxRadius );
    float roundedDist = length( max( abs( planeSpaceCoord ) - corner + r, 0.0 ) ) - r;
    float s = step( innerRadDist * -1.0, r );
    return mix( innerRadDist, roundedDist, s );
 }

 if (vUv.x < 0.5 && vUv.y < 0.5) {
    float r = min( u_borderRadiusBottomLeft, maxRadius );
    float roundedDist = length( max( abs( planeSpaceCoord ) - corner + r, 0.0 ) ) - r;
    float s = step( innerRadDist * -1.0, r );
    return mix( innerRadDist, roundedDist, s );
 }
}

vec4 sampleTexture() {
 float textureRatio = u_tSize.x / u_tSize.y;
 float panelRatio = u_size.x / u_size.y;
 vec2 uv = vUv;
 if ( u_backgroundMapping == 1 ) {
    if ( textureRatio < panelRatio ) {
     float newX = uv.x * ( panelRatio / textureRatio );
     newX += 0.5 - 0.5 * ( panelRatio / textureRatio );
     uv.x = newX;
    } else {
     float newY = uv.y * ( textureRatio / panelRatio );
     newY += 0.5 - 0.5 * ( textureRatio / panelRatio );
     uv.y = newY;
    }
 } else if ( u_backgroundMapping == 2 ) {
    if ( textureRatio < panelRatio ) {
     float newY = uv.y * ( textureRatio / panelRatio );
     newY += 0.5 - 0.5 * ( textureRatio / panelRatio );
     uv.y = newY;
    } else {
     float newX = uv.x * ( panelRatio / textureRatio );
     newX += 0.5 - 0.5 * ( panelRatio / textureRatio );
     uv.x = newX;
    }
 }
 return texture2D( u_texture, uv ).rgba;
}

vec3 decodeSRGB( vec3 c ) {
 vec3 low = c / 12.92;
 vec3 high = pow( ( c + 0.055 ) / 1.055, vec3( 2.4 ) );
 return mix( low, high, step( vec3( 0.04045 ), c ) );
}

void main() {

 float edgeDist = getEdgeDist();
 float change = fwidth( edgeDist );

 vec4 textureSample = sampleTexture();
 vec3 texRgb = u_decodeTextureSRGB
  ? decodeSRGB( textureSample.rgb )
  : textureSample.rgb;
 vec3 baseColor = u_color;

 if ( u_useGradient ) {
    vec2 dir = vec2( sin( u_gradientAngle ), cos( u_gradientAngle ) );
    float t = clamp( dot( vUv - 0.5, dir ) + 0.5, 0.0, 1.0 );
    baseColor = mix( u_gradientColorA, u_gradientColorB, t );
 }

 vec3 blendedColor = texRgb * baseColor;

 float alpha = smoothstep( change, 0.0, edgeDist );
 float blendedOpacity = u_opacity * textureSample.a * alpha;

 vec4 frameColor = vec4( blendedColor, blendedOpacity );

 if ( u_borderWidth <= 0.0 ) {
    gl_FragColor = frameColor;
 } else {
    vec4 borderColor = vec4( u_borderColor, u_borderOpacity * alpha );
    float stp = smoothstep( edgeDist + change, edgeDist, u_borderWidth * -1.0 );
    gl_FragColor = mix( frameColor, borderColor, stp );
 }

 if ( gl_FragColor.a < 0.01 ) discard;

 #include <clipping_planes_fragment>
 #include <colorspace_fragment>
}
`;
const MSDF_TEXT_VERTEX_SHADER = `
varying vec2 vUv;

#include <clipping_planes_pars_vertex>

void main() {
  vUv = uv;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  #include <clipping_planes_vertex>
}
`;
const MSDF_TEXT_FRAGMENT_SHADER = `
uniform sampler2D u_texture;
uniform vec3 u_color;
uniform float u_opacity;
uniform float u_pxRange;
uniform bool u_useRGSS;

varying vec2 vUv;

#include <clipping_planes_pars_fragment>

float median(float r, float g, float b) {
  return max(min(r, g), min(max(r, g), b));
}

float screenPxRange() {
  vec2 unitRange = vec2(u_pxRange)/vec2(textureSize(u_texture, 0));
  vec2 screenTexSize = vec2(1.0)/fwidth(vUv);
  return max(0.5*dot(unitRange, screenTexSize), 1.0);
}

float tap(vec2 offsetUV) {
  vec3 msd = texture(u_texture, offsetUV).rgb;
  float sd = median(msd.r, msd.g, msd.b);
  float screenPxDistance = screenPxRange() * (sd - 0.5);
  float alpha = clamp(screenPxDistance + 0.5, 0.0, 1.0);
  return alpha;
}

void main() {
  float alpha;

  if ( u_useRGSS ) {
    vec2 dx = dFdx(vUv);
    vec2 dy = dFdy(vUv);
    vec2 uvOffsets = vec2(0.125, 0.375);
    vec2 offsetUV = vec2(0.0, 0.0);

    alpha = 0.0;
    offsetUV.xy = vUv + uvOffsets.x * dx + uvOffsets.y * dy;
    alpha += tap(offsetUV);
    offsetUV.xy = vUv - uvOffsets.x * dx - uvOffsets.y * dy;
    alpha += tap(offsetUV);
    offsetUV.xy = vUv + uvOffsets.y * dx - uvOffsets.x * dy;
    alpha += tap(offsetUV);
    offsetUV.xy = vUv - uvOffsets.y * dx + uvOffsets.x * dy;
    alpha += tap(offsetUV);
    alpha *= 0.25;
 } else {
    alpha = tap( vUv );
 }

 alpha *= u_opacity;

 if ( alpha < 0.02) discard;

 gl_FragColor = vec4( u_color, alpha );

 #include <clipping_planes_fragment>
 #include <colorspace_fragment>
}
`;
const DEFAULT_WHITE_COLOR = new Color(DEFAULT_BACKGROUND_WHITE_HEX);
class MaterialController {
  constructor(styles) {
    __publicField(this, "styles");
    __publicField(this, "backgroundMaterial", null);
    __publicField(this, "textMaterial", null);
    __publicField(this, "backgroundUniforms");
    __publicField(this, "textUniforms");
    this.styles = styles;
    const defaultTexture = getDefaultTexture();
    this.textUniforms = {
      u_texture: { value: defaultTexture },
      u_color: { value: styles.get("fontColor") },
      u_opacity: { value: styles.get("fontOpacity") },
      u_pxRange: { value: DEFAULT_FONT_PX_RANGE },
      u_useRGSS: { value: styles.get("fontSupersampling") }
    };
    const radius = styles.get("borderRadius");
    const initialRadius = Array.isArray(radius) ? radius[0] : radius;
    this.backgroundUniforms = {
      u_texture: { value: defaultTexture },
      u_color: { value: styles.get("backgroundColor") },
      u_opacity: { value: styles.get("backgroundOpacity") },
      u_backgroundMapping: {
        value: BACKGROUND_MAPPING_INDEX[styles.get("backgroundSize")]
      },
      u_borderWidth: { value: styles.get("borderWidth") },
      u_borderColor: { value: styles.get("borderColor") },
      u_borderRadiusTopLeft: { value: initialRadius },
      u_borderRadiusTopRight: { value: initialRadius },
      u_borderRadiusBottomRight: { value: initialRadius },
      u_borderRadiusBottomLeft: { value: initialRadius },
      u_borderOpacity: { value: styles.get("borderOpacity") },
      u_size: { value: new Vector2(1, 1) },
      u_tSize: { value: new Vector2(1, 1) },
      u_decodeTextureSRGB: { value: false },
      u_useGradient: { value: false },
      u_gradientColorA: { value: new Color() },
      u_gradientColorB: { value: new Color() },
      u_gradientAngle: { value: Math.PI }
    };
  }
  getBackgroundMaterial() {
    if (!this.backgroundMaterial) {
      this.backgroundMaterial = new ShaderMaterial({
        uniforms: this.backgroundUniforms,
        transparent: true,
        side: this.styles.get("side"),
        clipping: true,
        vertexShader: BACKGROUND_VERTEX_SHADER,
        fragmentShader: BACKGROUND_FRAGMENT_SHADER
      });
    }
    return this.backgroundMaterial;
  }
  getTextMaterial() {
    if (!this.textMaterial) {
      this.textMaterial = new ShaderMaterial({
        uniforms: this.textUniforms,
        transparent: true,
        side: this.styles.get("side"),
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
        clipping: true,
        vertexShader: MSDF_TEXT_VERTEX_SHADER,
        fragmentShader: MSDF_TEXT_FRAGMENT_SHADER
      });
    }
    return this.textMaterial;
  }
  updateDepthLayer(depth) {
    if (this.backgroundMaterial) {
      const frameLayer = depth * 2;
      const hasOffset = frameLayer > 0;
      this.backgroundMaterial.polygonOffset = hasOffset;
      this.backgroundMaterial.polygonOffsetFactor = hasOffset ? -frameLayer * 2 : 0;
      this.backgroundMaterial.polygonOffsetUnits = hasOffset ? -frameLayer * 4 : 0;
    }
    if (this.textMaterial) {
      const textLayer = depth * 2 + 1;
      this.textMaterial.polygonOffset = true;
      this.textMaterial.polygonOffsetFactor = -textLayer * 2;
      this.textMaterial.polygonOffsetUnits = -textLayer * 4;
    }
  }
  updateBackgroundUniforms(size) {
    const rawTexture = this.styles.get("backgroundTexture");
    const texture = rawTexture ?? getDefaultTexture();
    const image = texture.image;
    const imageWidth = (image == null ? void 0 : image.width) ?? 1;
    const imageHeight = (image == null ? void 0 : image.height) ?? 1;
    this.backgroundUniforms.u_texture.value = texture;
    this.backgroundUniforms.u_decodeTextureSRGB.value = !texture.isDefault && texture.colorSpace === NoColorSpace;
    this.backgroundUniforms.u_tSize.value.set(
      imageWidth,
      imageHeight
    );
    this.backgroundUniforms.u_size.value.copy(size);
    if (texture.isDefault) {
      this.backgroundUniforms.u_color.value = this.styles.get("backgroundColor");
      this.backgroundUniforms.u_opacity.value = this.styles.get("backgroundOpacity");
    } else {
      const localColor = this.styles.getLocal("backgroundColor");
      const localOpacity = this.styles.getLocal("backgroundOpacity");
      this.backgroundUniforms.u_color.value = localColor ?? DEFAULT_WHITE_COLOR;
      this.backgroundUniforms.u_opacity.value = localOpacity !== void 0 ? localOpacity : DEFAULT_BACKGROUND_OPAQUE_OPACITY;
    }
    const mapping = BACKGROUND_MAPPING_INDEX[this.styles.get("backgroundSize")];
    this.backgroundUniforms.u_backgroundMapping.value = mapping;
    this.backgroundUniforms.u_borderWidth.value = this.styles.get("borderWidth");
    this.backgroundUniforms.u_borderColor.value = this.styles.get("borderColor");
    this.backgroundUniforms.u_borderOpacity.value = this.styles.get("borderOpacity");
    const gradient = this.styles.get("backgroundGradient");
    if (gradient) {
      const angleDeg = gradient.angle ?? DEFAULT_GRADIENT_ANGLE;
      this.backgroundUniforms.u_useGradient.value = true;
      this.backgroundUniforms.u_gradientColorA.value.copy(
        gradient.colors[0]
      );
      this.backgroundUniforms.u_gradientColorB.value.copy(
        gradient.colors[1]
      );
      this.backgroundUniforms.u_gradientAngle.value = angleDeg * Math.PI / 180;
    } else {
      this.backgroundUniforms.u_useGradient.value = false;
    }
    if (this.backgroundMaterial) {
      this.backgroundMaterial.side = this.styles.get("side");
    }
    const borderRadius = this.styles.get("borderRadius");
    if (Array.isArray(borderRadius)) {
      this.backgroundUniforms.u_borderRadiusTopLeft.value = borderRadius[0];
      this.backgroundUniforms.u_borderRadiusTopRight.value = borderRadius[1];
      this.backgroundUniforms.u_borderRadiusBottomRight.value = borderRadius[2];
      this.backgroundUniforms.u_borderRadiusBottomLeft.value = borderRadius[3];
    } else {
      this.backgroundUniforms.u_borderRadiusTopLeft.value = borderRadius;
      this.backgroundUniforms.u_borderRadiusTopRight.value = borderRadius;
      this.backgroundUniforms.u_borderRadiusBottomRight.value = borderRadius;
      this.backgroundUniforms.u_borderRadiusBottomLeft.value = borderRadius;
    }
  }
  updateTextUniforms(params) {
    var _a;
    const { fontTexture, fontAsset } = params;
    const pxRange = ((_a = fontAsset == null ? void 0 : fontAsset.json.distanceField) == null ? void 0 : _a.distanceRange) ?? DEFAULT_FONT_PX_RANGE;
    this.textUniforms.u_texture.value = fontTexture ?? getDefaultTexture();
    this.textUniforms.u_color.value = this.styles.get("fontColor");
    this.textUniforms.u_opacity.value = this.styles.get("fontOpacity");
    this.textUniforms.u_pxRange.value = pxRange;
    this.textUniforms.u_useRGSS.value = this.styles.get("fontSupersampling");
    if (this.textMaterial) {
      this.textMaterial.side = this.styles.get("side");
    }
  }
  setClippingPlanes(planes) {
    const activePlanes = planes.length > 0 ? planes : null;
    if (this.textMaterial) {
      this.textMaterial.clippingPlanes = activePlanes;
    }
    if (this.backgroundMaterial) {
      this.backgroundMaterial.clippingPlanes = activePlanes;
    }
  }
  dispose() {
    if (this.backgroundMaterial) {
      this.backgroundMaterial.dispose();
      this.backgroundMaterial = null;
    }
    if (this.textMaterial) {
      this.textMaterial.dispose();
      this.textMaterial = null;
    }
  }
}
class StateController {
  constructor() {
    __publicField(this, "statesMap", /* @__PURE__ */ new Map());
    __publicField(this, "statesRecord", {});
    __publicField(this, "currentStateName");
  }
  get currentState() {
    return this.currentStateName;
  }
  get states() {
    return this.statesRecord;
  }
  hasState(stateName) {
    return this.statesMap.has(stateName);
  }
  setupState(definition) {
    this.statesMap.set(definition.state, definition);
    this.statesRecord[definition.state] = definition;
  }
  transitionTo(stateName) {
    const savedState = this.statesMap.get(stateName);
    if (!savedState) {
      console.warn(`state "${stateName}" does not exist within this component`);
      return { changed: false };
    }
    if (stateName === this.currentStateName) {
      return { changed: false };
    }
    this.currentStateName = stateName;
    return {
      changed: true,
      attributes: savedState.attributes,
      onSet: savedState.onSet,
      transition: savedState.transition
    };
  }
  clear() {
    this.statesMap.clear();
    this.statesRecord = {};
    this.currentStateName = void 0;
  }
}
const DEFAULT_FONT_COLOR = new Color(DEFAULT_FONT_COLOR_HEX);
const DEFAULT_BG_COLOR = new Color(DEFAULT_BACKGROUND_COLOR_HEX);
const DEFAULT_BORDER_COLOR = new Color(DEFAULT_BORDER_COLOR_HEX);
const PROPERTY_REGISTRY = {
  width: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  height: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  minWidth: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  maxWidth: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  minHeight: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  maxHeight: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  padding: {
    defaultValue: () => DEFAULT_PADDING,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true
  },
  margin: {
    defaultValue: () => DEFAULT_MARGIN,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  gap: {
    defaultValue: () => DEFAULT_GAP,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  columnGap: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  rowGap: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  display: {
    defaultValue: () => Display.FLEX,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  gridTemplateColumns: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  gridTemplateRows: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  gridAutoColumns: {
    defaultValue: () => "auto",
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  gridAutoRows: {
    defaultValue: () => "auto",
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  gridAutoFlow: {
    defaultValue: () => GridAutoFlow.ROW,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  justifyItems: {
    defaultValue: () => JustifyItems.STRETCH,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  alignContent: {
    defaultValue: () => AlignContent.START,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  gridColumn: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  gridRow: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  justifySelf: {
    defaultValue: () => JustifySelf.AUTO,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  content: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnText: true,
    propagateLayoutToRoot: true
  },
  fontFamily: {
    defaultValue: () => null,
    inheritable: true,
    dirtyFlags: DirtyFlag.None
  },
  fontTexture: {
    defaultValue: () => null,
    inheritable: true,
    dirtyFlags: DirtyFlag.None
  },
  fontSize: {
    defaultValue: () => DEFAULT_FONT_SIZE,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnText: true,
    propagateLayoutToRoot: true
  },
  fontColor: {
    defaultValue: () => DEFAULT_FONT_COLOR,
    inheritable: true,
    dirtyFlags: DirtyFlag.Visual
  },
  fontOpacity: {
    defaultValue: () => DEFAULT_FONT_OPACITY,
    inheritable: true,
    dirtyFlags: DirtyFlag.Visual
  },
  fontKerning: {
    defaultValue: () => FontKerning.NORMAL,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnText: true,
    propagateLayoutToRoot: true
  },
  fontSupersampling: {
    defaultValue: () => true,
    inheritable: true,
    dirtyFlags: DirtyFlag.Visual
  },
  letterSpacing: {
    defaultValue: () => DEFAULT_LETTER_SPACING,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true
  },
  interLine: {
    defaultValue: () => DEFAULT_INTER_LINE,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true
  },
  breakOn: {
    defaultValue: () => DEFAULT_BREAK_ON,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnText: true,
    propagateLayoutToRoot: true
  },
  whiteSpace: {
    defaultValue: () => Whitespace.PRE_LINE,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    parseOnText: true,
    propagateLayoutToRoot: true
  },
  textAlign: {
    defaultValue: () => TextAlign.CENTER,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  textType: {
    defaultValue: () => TextType.MSDF,
    inheritable: true,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  justifyContent: {
    defaultValue: () => JustifyContent.START,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  alignItems: {
    defaultValue: () => AlignItems.CENTER,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  alignSelf: {
    defaultValue: () => AlignSelf.AUTO,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  contentDirection: {
    defaultValue: () => ContentDirection.COLUMN,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  flexWrap: {
    defaultValue: () => FlexWrap.NOWRAP,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
  },
  flexGrow: {
    defaultValue: () => 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  flexShrink: {
    defaultValue: () => 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  verticalAlign: {
    defaultValue: () => VerticalAlign.TOP,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    propagateLayoutToRoot: true,
    affectsOuterBox: true
  },
  backgroundColor: {
    defaultValue: () => DEFAULT_BG_COLOR,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual
  },
  backgroundOpacity: {
    defaultValue: () => DEFAULT_BACKGROUND_OPACITY,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual
  },
  backgroundTexture: {
    defaultValue: () => null,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual
  },
  backgroundSize: {
    defaultValue: () => BackgroundSize.COVER,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual
  },
  backgroundGradient: {
    defaultValue: () => null,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual
  },
  side: {
    defaultValue: () => DEFAULT_SIDE,
    inheritable: true,
    dirtyFlags: DirtyFlag.Visual
  },
  borderRadius: {
    defaultValue: () => DEFAULT_BORDER_RADIUS,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual
  },
  borderWidth: {
    defaultValue: () => DEFAULT_BORDER_WIDTH,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual
  },
  borderColor: {
    defaultValue: () => DEFAULT_BORDER_COLOR,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual
  },
  borderOpacity: {
    defaultValue: () => DEFAULT_BORDER_OPACITY,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual
  },
  hiddenOverflow: {
    defaultValue: () => false,
    inheritable: false,
    dirtyFlags: DirtyFlag.None
  },
  bestFit: {
    defaultValue: () => BestFit.NONE,
    inheritable: false,
    dirtyFlags: DirtyFlag.None,
    parseOnBlockBestFit: true
  },
  offset: {
    defaultValue: () => DEFAULT_OFFSET,
    inheritable: false,
    dirtyFlags: DirtyFlag.Visual
  }
};
function isKnownStyleProperty(key) {
  return Object.prototype.hasOwnProperty.call(PROPERTY_REGISTRY, key);
}
function areStyleValuesEqual(currentValue, nextValue) {
  if (Object.is(currentValue, nextValue)) {
    return true;
  }
  if (!Array.isArray(currentValue) || !Array.isArray(nextValue)) {
    return false;
  }
  if (currentValue.length !== nextValue.length) {
    return false;
  }
  for (let i = 0; i < currentValue.length; i++) {
    if (!Object.is(currentValue[i], nextValue[i])) {
      return false;
    }
  }
  return true;
}
class StyleStore {
  constructor() {
    __publicField(this, "values", /* @__PURE__ */ new Map());
    __publicField(this, "parentStore", null);
  }
  setParent(parent) {
    this.parentStore = parent;
  }
  getLocal(key) {
    return this.values.get(key);
  }
  setLocal(key, value) {
    this.values.set(key, value);
  }
  get(key) {
    if (this.values.has(key)) {
      return this.values.get(key);
    }
    const descriptor = PROPERTY_REGISTRY[key];
    if (descriptor.inheritable && this.parentStore) {
      return this.parentStore.get(key);
    }
    return descriptor.defaultValue();
  }
  apply(params) {
    const { input, nodeKind } = params;
    const keys = Object.keys(input);
    if (keys.length === 0) {
      return {
        dirtyFlags: DirtyFlag.None,
        propagateLayoutToRoot: false,
        affectsOuterBox: false,
        fontFamilyChanged: false,
        fontTextureChanged: false,
        hasChanges: false
      };
    }
    let dirtyFlags = DirtyFlag.None;
    let propagateLayoutToRoot = false;
    let affectsOuterBox = false;
    let fontFamilyChanged = false;
    let fontTextureChanged = false;
    let hasChanges = false;
    for (const key of keys) {
      if (key === "fontFamily" && input.fontFamily !== void 0) {
        fontFamilyChanged = true;
        hasChanges = true;
        continue;
      }
      if (key === "fontTexture" && input.fontTexture !== void 0) {
        fontTextureChanged = true;
        hasChanges = true;
        continue;
      }
      if (!isKnownStyleProperty(key)) {
        continue;
      }
      const nextValue = input[key];
      const currentValue = this.values.get(key);
      if (areStyleValuesEqual(currentValue, nextValue)) {
        continue;
      }
      const descriptor = PROPERTY_REGISTRY[key];
      this.values.set(key, nextValue);
      hasChanges = true;
      dirtyFlags |= descriptor.dirtyFlags;
      if (descriptor.propagateLayoutToRoot) {
        propagateLayoutToRoot = true;
      }
      if (descriptor.affectsOuterBox) {
        affectsOuterBox = true;
      }
      if (descriptor.parseOnText && (nodeKind.isText || descriptor.inheritable)) {
        dirtyFlags |= DirtyFlag.Parse;
      }
      if (descriptor.parseOnInlineBlock && nodeKind.isInlineBlock) {
        dirtyFlags |= DirtyFlag.Parse;
      }
      if (key === "bestFit" && nodeKind.isBlock) {
        dirtyFlags |= DirtyFlag.Parse | DirtyFlag.Layout;
      } else if (descriptor.parseOnBlockBestFit && nodeKind.isBlock && this.get("bestFit") !== BestFit.NONE) {
        dirtyFlags |= DirtyFlag.Parse;
      }
    }
    return {
      dirtyFlags,
      propagateLayoutToRoot,
      affectsOuterBox,
      fontFamilyChanged,
      fontTextureChanged,
      hasChanges
    };
  }
}
const Easings = {
  linear: (t) => t,
  easeOutQuad: (t) => 1 - (1 - t) * (1 - t),
  easeInOutQuad: (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  easeOutCubic: (t) => 1 - Math.pow(1 - t, 3)
};
const NUMERIC_KEYS = /* @__PURE__ */ new Set([
  "offset",
  "backgroundOpacity",
  "fontOpacity",
  "borderOpacity",
  "borderWidth"
]);
const COLOR_KEYS = /* @__PURE__ */ new Set([
  "backgroundColor",
  "fontColor",
  "borderColor"
]);
class TransitionController {
  constructor() {
    __publicField(this, "numericTracks", /* @__PURE__ */ new Map());
    __publicField(this, "colorTracks", /* @__PURE__ */ new Map());
    __publicField(this, "stepOutput", {});
  }
  get hasActive() {
    return this.numericTracks.size > 0 || this.colorTracks.size > 0;
  }
  start(params) {
    const { styles, attributes, transition } = params;
    const duration = transition.duration;
    const easing = transition.easing ?? Easings.easeOutCubic;
    const immediate = {};
    let hasImmediate = false;
    for (const [key, rawValue] of Object.entries(attributes)) {
      if (rawValue === void 0) {
        continue;
      }
      if (NUMERIC_KEYS.has(key) && typeof rawValue === "number") {
        const numericKey = key;
        const currentValue = styles.get(numericKey);
        if (currentValue === rawValue) {
          this.numericTracks.delete(numericKey);
          continue;
        }
        this.numericTracks.set(numericKey, {
          from: currentValue,
          to: rawValue,
          elapsed: 0,
          duration,
          easing
        });
        continue;
      }
      if (COLOR_KEYS.has(key) && rawValue instanceof Color) {
        const colorKey = key;
        const currentColor = styles.get(colorKey);
        if (currentColor.equals(rawValue)) {
          this.colorTracks.delete(colorKey);
          continue;
        }
        const existing = this.colorTracks.get(colorKey);
        if (existing) {
          existing.from.copy(currentColor);
          existing.to.copy(rawValue);
          existing.current.copy(currentColor);
          existing.elapsed = 0;
          existing.duration = duration;
          existing.easing = easing;
        } else {
          this.colorTracks.set(colorKey, {
            from: currentColor.clone(),
            to: rawValue.clone(),
            current: currentColor.clone(),
            elapsed: 0,
            duration,
            easing
          });
        }
        continue;
      }
      immediate[key] = rawValue;
      hasImmediate = true;
    }
    return hasImmediate ? immediate : null;
  }
  step(deltaSeconds) {
    const dt = Math.max(0, deltaSeconds);
    for (const key of Object.keys(this.stepOutput)) {
      delete this.stepOutput[key];
    }
    let hasValues = false;
    for (const [key, track] of this.numericTracks) {
      track.elapsed += dt;
      const progress = Math.min(1, track.elapsed / track.duration);
      const eased = track.easing(progress);
      this.stepOutput[key] = track.from + (track.to - track.from) * eased;
      hasValues = true;
      if (progress >= 1) {
        this.numericTracks.delete(key);
      }
    }
    for (const [key, track] of this.colorTracks) {
      track.elapsed += dt;
      const progress = Math.min(1, track.elapsed / track.duration);
      const eased = track.easing(progress);
      track.current.lerpColors(track.from, track.to, eased);
      this.stepOutput[key] = track.current;
      hasValues = true;
      if (progress >= 1) {
        this.colorTracks.delete(key);
      }
    }
    return {
      values: this.stepOutput,
      hasValues,
      hasActive: this.hasActive
    };
  }
  cancel() {
    this.numericTracks.clear();
    this.colorTracks.clear();
  }
}
function createFontAsset(params) {
  const { name, json, texture } = params;
  const charsByChar = /* @__PURE__ */ new Map();
  for (const charEntry of json.chars) {
    charsByChar.set(charEntry.char, charEntry);
  }
  const kernings = /* @__PURE__ */ new Map();
  if (json.kernings) {
    for (const entry of json.kernings) {
      if (entry.amount === 0) {
        continue;
      }
      const pair = String.fromCharCode(entry.first, entry.second);
      kernings.set(pair, entry.amount);
    }
  }
  return {
    name,
    json,
    charsByChar,
    kernings,
    texture
  };
}
function configureFontTexture(texture) {
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
}
class FontRegistry {
  constructor(options = {}) {
    __publicField(this, "fileLoader");
    __publicField(this, "textureLoader");
    __publicField(this, "fonts", /* @__PURE__ */ new Map());
    __publicField(this, "textures", /* @__PURE__ */ new Map());
    __publicField(this, "requestedFonts", /* @__PURE__ */ new Set());
    __publicField(this, "requestedTextures", /* @__PURE__ */ new Set());
    __publicField(this, "pendingFontLoads", /* @__PURE__ */ new Map());
    __publicField(this, "pendingTextureLoads", /* @__PURE__ */ new Map());
    __publicField(this, "records", /* @__PURE__ */ new Map());
    this.fileLoader = options.fileLoader ?? new FileLoader();
    this.textureLoader = options.textureLoader ?? new TextureLoader();
  }
  addFont(params) {
    const { name, json, texture } = params;
    const configuredTexture = texture ? configureFontTexture(texture) : void 0;
    const asset = createFontAsset({
      name,
      json,
      texture: configuredTexture
    });
    this.requestedFonts.add(name);
    this.fonts.set(name, asset);
    if (configuredTexture) {
      this.requestedTextures.add(name);
      this.textures.set(name, configuredTexture);
    }
    return asset;
  }
  async loadFont(params) {
    const { name, jsonUrl, textureUrl } = params;
    const fontPromise = this.loadFontJsonAsync(jsonUrl);
    const texturePromise = textureUrl ? this.loadTextureAsync(textureUrl) : Promise.resolve(void 0);
    const [baseAsset, loadedTexture] = await Promise.all([
      fontPromise,
      texturePromise
    ]);
    const resolvedName = name ?? jsonUrl;
    const asset = loadedTexture || resolvedName !== baseAsset.name ? {
      ...baseAsset,
      name: resolvedName,
      texture: loadedTexture ?? baseAsset.texture
    } : baseAsset;
    this.fonts.set(jsonUrl, asset);
    this.requestedFonts.add(jsonUrl);
    this.fonts.set(resolvedName, asset);
    this.requestedFonts.add(resolvedName);
    if (loadedTexture) {
      this.textures.set(resolvedName, loadedTexture);
      this.requestedTextures.add(resolvedName);
    }
    return asset;
  }
  hasFont(name) {
    return this.fonts.has(name);
  }
  getFont(name) {
    return this.fonts.get(name);
  }
  setFontFamily(subscriber, fontFamily) {
    if (typeof fontFamily === "string") {
      this.loadFontJson(subscriber, fontFamily);
      return;
    }
    const asset = "charsByChar" in fontFamily ? fontFamily : createFontAsset({ name: "inline", json: fontFamily });
    const record = this.ensureRecord(subscriber);
    record.asset = asset;
    subscriber.onFontFamilyLoaded(asset);
  }
  setFontTexture(subscriber, textureOrUrl) {
    if (typeof textureOrUrl !== "string") {
      const configured = configureFontTexture(textureOrUrl);
      this.ensureRecord(subscriber);
      subscriber.onFontTextureLoaded(configured);
      return;
    }
    const url = textureOrUrl;
    const record = this.ensureRecord(subscriber);
    record.textureKey = url;
    const existingTexture = this.textures.get(url);
    if (existingTexture) {
      subscriber.onFontTextureLoaded(existingTexture);
      return;
    }
    void this.loadTextureAsync(url).catch(() => {
    });
  }
  getFontOf(subscriber) {
    const direct = this.records.get(subscriber.id);
    if (direct) {
      return direct;
    }
    if (subscriber.parentUI) {
      return this.getFontOf(subscriber.parentUI);
    }
    return void 0;
  }
  unregister(componentId) {
    this.records.delete(componentId);
  }
  get recordCount() {
    return this.records.size;
  }
  dispose() {
    const disposed = /* @__PURE__ */ new Set();
    for (const texture of this.textures.values()) {
      if (!disposed.has(texture)) {
        disposed.add(texture);
        texture.dispose();
      }
    }
    this.fonts.clear();
    this.textures.clear();
    this.requestedFonts.clear();
    this.requestedTextures.clear();
    this.pendingFontLoads.clear();
    this.pendingTextureLoads.clear();
    this.records.clear();
  }
  ensureRecord(subscriber) {
    const existing = this.records.get(subscriber.id);
    if (existing) {
      return existing;
    }
    const created = { component: subscriber };
    this.records.set(subscriber.id, created);
    return created;
  }
  loadFontJson(subscriber, url) {
    const record = this.ensureRecord(subscriber);
    record.jsonKey = url;
    const existing = this.fonts.get(url);
    if (existing) {
      record.asset = existing;
      subscriber.onFontFamilyLoaded(existing);
      return;
    }
    void this.loadFontJsonAsync(url).catch(() => {
    });
  }
  loadFontJsonAsync(url) {
    const cached = this.fonts.get(url);
    if (cached) {
      return Promise.resolve(cached);
    }
    const pending = this.pendingFontLoads.get(url);
    if (pending) {
      return pending;
    }
    this.requestedFonts.add(url);
    let settled = false;
    const promise = new Promise((resolve, reject) => {
      this.fileLoader.load(
        url,
        (response) => {
          settled = true;
          try {
            const parsed = JSON.parse(String(response));
            const asset = createFontAsset({ name: url, json: parsed });
            this.fonts.set(url, asset);
            this.pendingFontLoads.delete(url);
            for (const record of this.records.values()) {
              if (record.jsonKey === url) {
                record.asset = asset;
                record.component.onFontFamilyLoaded(asset);
              }
            }
            resolve(asset);
          } catch (error) {
            this.pendingFontLoads.delete(url);
            this.requestedFonts.delete(url);
            console.error(`Failed to parse font JSON from '${url}':`, error);
            reject(error);
          }
        },
        void 0,
        (error) => {
          settled = true;
          this.pendingFontLoads.delete(url);
          this.requestedFonts.delete(url);
          console.error(`Failed to load font JSON from '${url}':`, error);
          reject(error);
        }
      );
    });
    if (!settled) {
      this.pendingFontLoads.set(url, promise);
    }
    return promise;
  }
  loadTextureAsync(url) {
    const cached = this.textures.get(url);
    if (cached) {
      return Promise.resolve(cached);
    }
    const pending = this.pendingTextureLoads.get(url);
    if (pending) {
      return pending;
    }
    this.requestedTextures.add(url);
    let settled = false;
    const promise = new Promise((resolve, reject) => {
      this.textureLoader.load(
        url,
        (loadedTexture) => {
          settled = true;
          const configured = configureFontTexture(loadedTexture);
          this.textures.set(url, configured);
          this.pendingTextureLoads.delete(url);
          for (const record of this.records.values()) {
            if (record.textureKey === url) {
              record.component.onFontTextureLoaded(configured);
            }
          }
          resolve(configured);
        },
        void 0,
        (error) => {
          settled = true;
          this.pendingTextureLoads.delete(url);
          this.requestedTextures.delete(url);
          console.error(`Failed to load font texture from '${url}':`, error);
          reject(error);
        }
      );
    });
    if (!settled) {
      this.pendingTextureLoads.set(url, promise);
    }
    return promise;
  }
}
const MAX_AUTO_DELTA_SECONDS = 0.1;
class UpdateScheduler {
  constructor() {
    __publicField(this, "components", /* @__PURE__ */ new Set());
    __publicField(this, "componentsById", /* @__PURE__ */ new Map());
    __publicField(this, "pendingFlags", /* @__PURE__ */ new Map());
    __publicField(this, "activeTransitions", /* @__PURE__ */ new Set());
    __publicField(this, "visualNodesBuffer", []);
    __publicField(this, "dirtyRootsBuffer", []);
    __publicField(this, "lastTickMs", null);
  }
  register(node) {
    this.components.add(node);
    this.componentsById.set(node.id, node);
  }
  unregister(node) {
    this.components.delete(node);
    this.componentsById.delete(node.id);
    this.pendingFlags.delete(node.id);
    this.activeTransitions.delete(node);
  }
  registerActiveTransition(node) {
    this.activeTransitions.add(node);
  }
  unregisterActiveTransition(node) {
    this.activeTransitions.delete(node);
  }
  hasPendingFlag(nodeId, flag) {
    const existing = this.pendingFlags.get(nodeId) ?? DirtyFlag.None;
    return (existing & flag) !== 0;
  }
  clearPendingFlags(nodeId, flags) {
    const existing = this.pendingFlags.get(nodeId);
    if (existing === void 0) {
      return;
    }
    const next = existing & ~flags;
    if (next === DirtyFlag.None) {
      this.pendingFlags.delete(nodeId);
    } else {
      this.pendingFlags.set(nodeId, next);
    }
  }
  requestUpdate(params) {
    const { node, flags } = params;
    if (flags === DirtyFlag.None) {
      return;
    }
    this.markSubtreeDirty(node, flags);
  }
  update(deltaSeconds) {
    this.stepActiveTransitions(deltaSeconds);
    if (this.pendingFlags.size === 0) {
      return;
    }
    let combinedFlags = DirtyFlag.None;
    for (const flags of this.pendingFlags.values()) {
      combinedFlags |= flags;
    }
    if ((combinedFlags & (DirtyFlag.Parse | DirtyFlag.Layout)) === 0) {
      this.runVisualFastPath();
      return;
    }
    const roots = this.collectDirtyRoots();
    const hasParse = (combinedFlags & DirtyFlag.Parse) !== 0;
    const hasLayout = (combinedFlags & DirtyFlag.Layout) !== 0;
    if (hasParse) {
      for (let i = 0; i < roots.length; i++) {
        this.traverseParsing(roots[i]);
      }
    }
    if (hasLayout) {
      for (let i = 0; i < roots.length; i++) {
        this.traverseMeasure(roots[i]);
      }
    }
    for (let i = 0; i < roots.length; i++) {
      this.traverseUpdates(roots[i]);
    }
    roots.length = 0;
  }
  get registeredCount() {
    return this.components.size;
  }
  markSubtreeDirty(node, flags) {
    if (!this.componentsById.has(node.id)) {
      return;
    }
    const existing = this.pendingFlags.get(node.id) ?? DirtyFlag.None;
    this.pendingFlags.set(node.id, existing | flags);
    for (let i = 0; i < node.childrenUIs.length; i++) {
      this.markSubtreeDirty(node.childrenUIs[i], flags);
    }
  }
  runVisualFastPath() {
    const nodes = this.visualNodesBuffer;
    nodes.length = 0;
    for (const nodeId of this.pendingFlags.keys()) {
      const node = this.componentsById.get(nodeId);
      if (node) {
        nodes.push(node);
      }
    }
    this.pendingFlags.clear();
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      node.updateInner();
      node.onAfterUpdate();
    }
    nodes.length = 0;
  }
  collectDirtyRoots() {
    const roots = this.dirtyRootsBuffer;
    roots.length = 0;
    for (const nodeId of this.pendingFlags.keys()) {
      const node = this.componentsById.get(nodeId);
      if (!node) {
        this.pendingFlags.delete(nodeId);
        continue;
      }
      let ancestor = node.parentUI;
      let hasDirtyAncestor = false;
      while (ancestor) {
        if (this.pendingFlags.has(ancestor.id)) {
          hasDirtyAncestor = true;
          break;
        }
        ancestor = ancestor.parentUI;
      }
      if (!hasDirtyAncestor) {
        roots.push(node);
      }
    }
    return roots;
  }
  stepActiveTransitions(deltaSeconds) {
    var _a;
    if (this.activeTransitions.size === 0) {
      this.lastTickMs = null;
      return;
    }
    const dt = this.resolveDeltaSeconds(deltaSeconds);
    for (const node of this.activeTransitions) {
      const stillActive = ((_a = node.stepTransitions) == null ? void 0 : _a.call(node, dt)) ?? false;
      if (!stillActive) {
        this.activeTransitions.delete(node);
      }
    }
    if (this.activeTransitions.size === 0) {
      this.lastTickMs = null;
    }
  }
  resolveDeltaSeconds(explicitDelta) {
    if (typeof explicitDelta === "number") {
      return Math.max(0, explicitDelta);
    }
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const dt = this.lastTickMs !== null ? Math.min((now - this.lastTickMs) / 1e3, MAX_AUTO_DELTA_SECONDS) : 0;
    this.lastTickMs = now;
    return Math.max(0, dt);
  }
  traverseParsing(node) {
    const flags = this.pendingFlags.get(node.id) ?? DirtyFlag.None;
    if ((flags & DirtyFlag.Parse) !== 0) {
      node.parseParams();
      this.pendingFlags.set(node.id, flags & ~DirtyFlag.Parse);
    }
    for (let i = 0; i < node.childrenUIs.length; i++) {
      this.traverseParsing(node.childrenUIs[i]);
    }
  }
  traverseMeasure(node) {
    var _a;
    for (let i = 0; i < node.childrenUIs.length; i++) {
      this.traverseMeasure(node.childrenUIs[i]);
    }
    const flags = this.pendingFlags.get(node.id) ?? DirtyFlag.None;
    if ((flags & DirtyFlag.Layout) !== 0) {
      (_a = node.measureLayout) == null ? void 0 : _a.call(node);
    }
  }
  traverseUpdates(node) {
    const flags = this.pendingFlags.get(node.id) ?? DirtyFlag.None;
    this.pendingFlags.delete(node.id);
    if ((flags & DirtyFlag.Layout) !== 0) {
      node.updateLayout();
    }
    if ((flags & DirtyFlag.Visual) !== 0) {
      node.updateInner();
    }
    for (let i = 0; i < node.childrenUIs.length; i++) {
      this.traverseUpdates(node.childrenUIs[i]);
    }
    if (flags !== DirtyFlag.None) {
      node.onAfterUpdate();
    }
  }
}
const VERTICES_PER_GLYPH = 4;
const INDICES_PER_GLYPH = 6;
const POSITION_COMPONENTS = 3;
const UV_COMPONENTS = 2;
const MAX_UINT16_VERTEX = 65535;
const WHITESPACE_REGEX = /\s/;
function countVisibleGlyphs(params) {
  const { inlines, font } = params;
  let count = 0;
  for (const inline of inlines) {
    const char = inline.glyph ?? "";
    if (char.length === 0 || WHITESPACE_REGEX.test(char)) {
      continue;
    }
    if (!font.charsByChar.has(char)) {
      console.error(
        `The character '${char}' is not included in the font characters set.`
      );
      continue;
    }
    count += 1;
  }
  return count;
}
function buildIndexArray(capacityGlyphs) {
  const vertexCount = capacityGlyphs * VERTICES_PER_GLYPH;
  const indexCount = capacityGlyphs * INDICES_PER_GLYPH;
  const indices = vertexCount <= MAX_UINT16_VERTEX ? new Uint16Array(indexCount) : new Uint32Array(indexCount);
  for (let i = 0; i < capacityGlyphs; i++) {
    const v = i * VERTICES_PER_GLYPH;
    const idx = i * INDICES_PER_GLYPH;
    indices[idx] = v;
    indices[idx + 1] = v + 2;
    indices[idx + 2] = v + 1;
    indices[idx + 3] = v + 1;
    indices[idx + 4] = v + 2;
    indices[idx + 5] = v + 3;
  }
  return indices;
}
function allocateGlyphBuffers(params) {
  const { geometry, capacityGlyphs } = params;
  const vertexCount = capacityGlyphs * VERTICES_PER_GLYPH;
  const positions = new Float32Array(vertexCount * POSITION_COMPONENTS);
  const uvs = new Float32Array(vertexCount * UV_COMPONENTS);
  const indices = buildIndexArray(capacityGlyphs);
  geometry.setAttribute(
    "position",
    new BufferAttribute(positions, POSITION_COMPONENTS)
  );
  geometry.setAttribute("uv", new BufferAttribute(uvs, UV_COMPONENTS));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.userData.glyphCapacity = capacityGlyphs;
  return { positions, uvs };
}
function populateGlyphBuffers(params) {
  const { geometry, inlines, font, positions, uvs } = params;
  const common = font.json.common;
  let glyphIndex = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const inline of inlines) {
    const char = inline.glyph ?? "";
    if (char.length === 0 || WHITESPACE_REGEX.test(char)) {
      continue;
    }
    const charObj = font.charsByChar.get(char);
    if (!charObj) {
      continue;
    }
    const x0 = inline.offsetX;
    const y0 = inline.offsetY;
    const x1 = x0 + inline.width;
    const y1 = y0 + inline.height;
    if (x0 < minX) {
      minX = x0;
    }
    if (y0 < minY) {
      minY = y0;
    }
    if (x1 > maxX) {
      maxX = x1;
    }
    if (y1 > maxY) {
      maxY = y1;
    }
    const p = glyphIndex * VERTICES_PER_GLYPH * POSITION_COMPONENTS;
    positions[p] = x0;
    positions[p + 1] = y1;
    positions[p + 2] = 0;
    positions[p + 3] = x1;
    positions[p + 4] = y1;
    positions[p + 5] = 0;
    positions[p + 6] = x0;
    positions[p + 7] = y0;
    positions[p + 8] = 0;
    positions[p + 9] = x1;
    positions[p + 10] = y0;
    positions[p + 11] = 0;
    const xMin = charObj.x / common.scaleW;
    const xMax = (charObj.x + charObj.width) / common.scaleW;
    const yMin = 1 - (charObj.y + charObj.height) / common.scaleH;
    const yMax = 1 - charObj.y / common.scaleH;
    const u = glyphIndex * VERTICES_PER_GLYPH * UV_COMPONENTS;
    uvs[u] = xMin;
    uvs[u + 1] = yMax;
    uvs[u + 2] = xMax;
    uvs[u + 3] = yMax;
    uvs[u + 4] = xMin;
    uvs[u + 5] = yMin;
    uvs[u + 6] = xMax;
    uvs[u + 7] = yMin;
    glyphIndex += 1;
  }
  if (!geometry.boundingBox) {
    geometry.boundingBox = new Box3();
  }
  if (!geometry.boundingSphere) {
    geometry.boundingSphere = new Sphere();
  }
  if (glyphIndex === 0) {
    geometry.boundingBox.makeEmpty();
    geometry.boundingSphere.makeEmpty();
  } else {
    geometry.boundingBox.min.set(minX, minY, 0);
    geometry.boundingBox.max.set(maxX, maxY, 0);
    geometry.boundingBox.getBoundingSphere(geometry.boundingSphere);
  }
  geometry.setDrawRange(0, glyphIndex * INDICES_PER_GLYPH);
  return glyphIndex;
}
class MSDFTextRenderer {
  constructor() {
    __publicField(this, "type", TextType.MSDF);
  }
  measureGlyph(params) {
    const { font, fontSize, glyph } = params;
    const scaleMult = fontSize / font.json.info.size;
    const charObj = font.charsByChar.get(glyph);
    let width = charObj ? charObj.width * scaleMult : fontSize / DEFAULT_GLYPH_WIDTH_DIVISOR;
    let height = charObj ? charObj.height * scaleMult : 0;
    if (width === 0) {
      width = charObj ? charObj.xadvance * scaleMult : fontSize;
    }
    if (height === 0) {
      height = fontSize * DEFAULT_GLYPH_HEIGHT_RATIO;
    }
    if (glyph === "\n") {
      width = 0;
    }
    const xadvance = charObj ? charObj.xadvance * scaleMult : width;
    const xoffset = charObj ? charObj.xoffset * scaleMult : 0;
    const anchor = charObj ? charObj.yoffset * scaleMult : 0;
    return {
      width,
      height,
      anchor,
      xadvance,
      xoffset
    };
  }
  getKerning(params) {
    const { font, glyphPair } = params;
    return font.kernings.get(glyphPair) ?? 0;
  }
  buildMesh(params) {
    const { inlines, font, material } = params;
    const geometry = new BufferGeometry();
    const visibleCount = countVisibleGlyphs({ inlines, font });
    const { positions, uvs } = allocateGlyphBuffers({
      geometry,
      capacityGlyphs: visibleCount
    });
    populateGlyphBuffers({
      geometry,
      inlines,
      font,
      positions,
      uvs
    });
    return new Mesh(geometry, material);
  }
  updateMesh(params) {
    const { mesh, inlines, font } = params;
    const geometry = mesh.geometry;
    if (typeof geometry.userData.glyphCapacity !== "number") {
      return false;
    }
    const currentCapacity = geometry.userData.glyphCapacity;
    const visibleCount = countVisibleGlyphs({ inlines, font });
    if (visibleCount === 0) {
      geometry.setDrawRange(0, 0);
      if (!geometry.boundingBox) {
        geometry.boundingBox = new Box3();
      }
      if (!geometry.boundingSphere) {
        geometry.boundingSphere = new Sphere();
      }
      geometry.boundingBox.makeEmpty();
      geometry.boundingSphere.makeEmpty();
      return true;
    }
    if (visibleCount <= currentCapacity) {
      const posAttr = geometry.getAttribute("position");
      const uvAttr = geometry.getAttribute("uv");
      populateGlyphBuffers({
        geometry,
        inlines,
        font,
        positions: posAttr.array,
        uvs: uvAttr.array
      });
      posAttr.needsUpdate = true;
      uvAttr.needsUpdate = true;
      return true;
    }
    const nextCapacity = Math.max(visibleCount, currentCapacity * 2);
    const { positions, uvs } = allocateGlyphBuffers({
      geometry,
      capacityGlyphs: nextCapacity
    });
    populateGlyphBuffers({
      geometry,
      inlines,
      font,
      positions,
      uvs
    });
    return true;
  }
}
class TextRendererRegistry {
  constructor() {
    __publicField(this, "renderers", /* @__PURE__ */ new Map());
    this.register(new MSDFTextRenderer());
  }
  register(renderer) {
    this.renderers.set(renderer.type, renderer);
  }
  get(type) {
    return this.renderers.get(type);
  }
  has(type) {
    return this.renderers.has(type);
  }
}
class UIContext {
  constructor() {
    __publicField(this, "scheduler");
    __publicField(this, "fonts");
    __publicField(this, "textRenderers");
    this.scheduler = new UpdateScheduler();
    this.fonts = new FontRegistry();
    this.textRenderers = new TextRendererRegistry();
  }
  update(deltaSeconds) {
    this.scheduler.update(deltaSeconds);
  }
}
let defaultContext = null;
function createUIContext() {
  return new UIContext();
}
function getDefaultUIContext() {
  if (!defaultContext) {
    defaultContext = new UIContext();
  }
  return defaultContext;
}
const NORMAL_BOTTOM = new Vector3(0, 1, 0);
const NORMAL_TOP = new Vector3(0, -1, 0);
const NORMAL_LEFT = new Vector3(1, 0, 0);
const NORMAL_RIGHT = new Vector3(-1, 0, 0);
const EMPTY_PLANES = Object.freeze([]);
class ClippingController {
  constructor() {
    __publicField(this, "planePool", [
      new Plane(),
      new Plane(),
      new Plane(),
      new Plane()
    ]);
    __publicField(this, "collectedPlanes", []);
  }
  updateLocalPlanes(host) {
    const parent = host.parentUI;
    if (!parent || !parent.getHiddenOverflow()) {
      return EMPTY_PLANES;
    }
    const pad = parent.getResolvedPadding();
    const halfWidth = parent.getWidth() / 2;
    const halfHeight = parent.getHeight() / 2;
    const [bottom, top, left, right] = this.planePool;
    bottom.set(NORMAL_BOTTOM, halfHeight - pad.bottom).applyMatrix4(
      parent.matrixWorld
    );
    top.set(NORMAL_TOP, halfHeight - pad.top).applyMatrix4(parent.matrixWorld);
    left.set(NORMAL_LEFT, halfWidth - pad.left).applyMatrix4(parent.matrixWorld);
    right.set(NORMAL_RIGHT, halfWidth - pad.right).applyMatrix4(
      parent.matrixWorld
    );
    return this.planePool;
  }
  collectPlanes(host) {
    this.collectedPlanes.length = 0;
    let current = host;
    while (current && current.parentUI) {
      const local = current.getLocalClippingPlanes();
      for (const plane of local) {
        this.collectedPlanes.push(plane);
      }
      current = current.parentUI;
    }
    return this.collectedPlanes;
  }
}
class UINode extends Object3D {
  constructor(options) {
    super();
    __publicField(this, "isUI", true);
    __publicField(this, "isBlock", false);
    __publicField(this, "isInlineBlock", false);
    __publicField(this, "isText", false);
    __publicField(this, "isBoxComponent", false);
    __publicField(this, "isInline", false);
    __publicField(this, "context");
    __publicField(this, "styles");
    __publicField(this, "stateController");
    __publicField(this, "transitions");
    __publicField(this, "clipping");
    __publicField(this, "autoLayout", true);
    __publicField(this, "parentUI", null);
    __publicField(this, "childrenUIs", []);
    __publicField(this, "childrenBoxes", []);
    __publicField(this, "childrenTexts", []);
    __publicField(this, "childrenInlines", []);
    __publicField(this, "childrenPos");
    __publicField(this, "resolvedFontAsset", null);
    __publicField(this, "resolvedFontTexture", null);
    __publicField(this, "measuredWidth", 0);
    __publicField(this, "measuredHeight", 0);
    __publicField(this, "layoutWidth", 0);
    __publicField(this, "layoutHeight", 0);
    __publicField(this, "hasLayoutSize", false);
    __publicField(this, "resolvedPaddingCache", {
      top: DEFAULT_PADDING,
      right: DEFAULT_PADDING,
      bottom: DEFAULT_PADDING,
      left: DEFAULT_PADDING
    });
    __publicField(this, "resolvedMarginCache", {
      top: DEFAULT_MARGIN,
      right: DEFAULT_MARGIN,
      bottom: DEFAULT_MARGIN,
      left: DEFAULT_MARGIN
    });
    __publicField(this, "onHierarchyChanged", () => {
      this.rebuildParentUI();
    });
    this.context = (options == null ? void 0 : options.context) ?? getDefaultUIContext();
    this.styles = new StyleStore();
    this.stateController = new StateController();
    this.transitions = new TransitionController();
    this.clipping = new ClippingController();
    this.context.scheduler.register(this);
    this.addEventListener("added", this.onHierarchyChanged);
    this.addEventListener("removed", this.onHierarchyChanged);
  }
  get currentState() {
    return this.stateController.currentState;
  }
  get states() {
    return this.stateController.states;
  }
  get padding() {
    return this.styles.get("padding");
  }
  get margin() {
    return this.styles.get("margin");
  }
  get gap() {
    return this.styles.get("gap");
  }
  get width() {
    return this.styles.getLocal("width");
  }
  get height() {
    return this.styles.getLocal("height");
  }
  get minWidth() {
    return this.styles.getLocal("minWidth");
  }
  get maxWidth() {
    return this.styles.getLocal("maxWidth");
  }
  get minHeight() {
    return this.styles.getLocal("minHeight");
  }
  get maxHeight() {
    return this.styles.getLocal("maxHeight");
  }
  get content() {
    return this.styles.getLocal("content");
  }
  set content(value) {
    this.styles.setLocal("content", value);
  }
  getWidth() {
    return this.styles.getLocal("width") ?? 0;
  }
  getHeight() {
    return this.styles.getLocal("height") ?? 0;
  }
  getMeasuredWidth() {
    if (this.hasLayoutSize) {
      return this.measuredWidth;
    }
    return this.getWidth();
  }
  getMeasuredHeight() {
    if (this.hasLayoutSize) {
      return this.measuredHeight;
    }
    return this.getHeight();
  }
  applyStretchedLayoutSize(width, height) {
    if (width !== void 0) {
      this.layoutWidth = width;
      this.hasLayoutSize = true;
    }
    if (height !== void 0) {
      this.layoutHeight = height;
      this.hasLayoutSize = true;
    }
  }
  isLayoutBoundary() {
    if (!this.isBlock && !this.isInlineBlock) {
      return false;
    }
    if (this.getFlexGrow() > 0 || this.getFlexShrink() > 0) {
      return false;
    }
    return this.styles.getLocal("width") !== void 0 && this.styles.getLocal("height") !== void 0;
  }
  getLayoutBoundaryRoot() {
    if (!this.parentUI || this.isLayoutBoundary()) {
      return this;
    }
    return this.parentUI.getLayoutBoundaryRoot();
  }
  getPadding() {
    return this.styles.get("padding");
  }
  getResolvedPadding() {
    return this.resolvedPaddingCache;
  }
  getResolvedMargin() {
    return this.resolvedMarginCache;
  }
  getGap() {
    return this.styles.get("gap");
  }
  getHiddenOverflow() {
    return this.styles.get("hiddenOverflow");
  }
  getFontSize() {
    return this.styles.get("fontSize");
  }
  getFontKerning() {
    return this.styles.get("fontKerning");
  }
  getLetterSpacing() {
    return this.styles.get("letterSpacing");
  }
  getInterLine() {
    return this.styles.get("interLine");
  }
  getBreakOn() {
    return this.styles.get("breakOn");
  }
  getWhiteSpace() {
    return this.styles.get("whiteSpace");
  }
  getTextAlign() {
    return this.styles.get("textAlign");
  }
  getTextType() {
    return this.styles.get("textType");
  }
  getJustifyContent() {
    return this.styles.get("justifyContent");
  }
  getAlignItems() {
    return this.styles.get("alignItems");
  }
  getAlignSelf() {
    return this.styles.get("alignSelf");
  }
  getContentDirection() {
    return this.styles.get("contentDirection");
  }
  getFlexWrap() {
    return this.styles.get("flexWrap");
  }
  getFlexGrow() {
    return this.styles.get("flexGrow");
  }
  getFlexShrink() {
    return this.styles.get("flexShrink");
  }
  getDisplay() {
    return this.styles.get("display");
  }
  getGridTemplateColumns() {
    return this.styles.get("gridTemplateColumns");
  }
  getGridTemplateRows() {
    return this.styles.get("gridTemplateRows");
  }
  getGridAutoColumns() {
    return this.styles.get("gridAutoColumns");
  }
  getGridAutoRows() {
    return this.styles.get("gridAutoRows");
  }
  getGridAutoFlow() {
    return this.styles.get("gridAutoFlow");
  }
  getColumnGap() {
    return this.styles.get("columnGap");
  }
  getRowGap() {
    return this.styles.get("rowGap");
  }
  getJustifyItems() {
    return this.styles.get("justifyItems");
  }
  getAlignContent() {
    return this.styles.get("alignContent");
  }
  getGridColumn() {
    return this.styles.get("gridColumn");
  }
  getGridRow() {
    return this.styles.get("gridRow");
  }
  getJustifySelf() {
    return this.styles.get("justifySelf");
  }
  getVerticalAlign() {
    return this.styles.get("verticalAlign");
  }
  getBestFit() {
    return this.styles.get("bestFit");
  }
  getOffset() {
    return this.styles.get("offset");
  }
  getSide() {
    return this.styles.get("side");
  }
  getBackgroundGradient() {
    return this.styles.get("backgroundGradient");
  }
  getFontAsset() {
    if (this.resolvedFontAsset) {
      return this.resolvedFontAsset;
    }
    if (this.parentUI) {
      return this.parentUI.getFontAsset();
    }
    return null;
  }
  getFontTexture() {
    if (this.resolvedFontTexture) {
      return this.resolvedFontTexture;
    }
    if (this.parentUI) {
      return this.parentUI.getFontTexture();
    }
    return null;
  }
  getHighestParent() {
    if (!this.parentUI) {
      return this;
    }
    return this.parentUI.getHighestParent();
  }
  getParentsNumber(depth = 0) {
    if (this.parentUI) {
      return this.parentUI.getParentsNumber(depth + 1);
    }
    return depth;
  }
  getLocalClippingPlanes() {
    return this.clipping.updateLocalPlanes(this);
  }
  getClippingPlanes() {
    return this.clipping.collectPlanes(this);
  }
  onFontFamilyLoaded(asset) {
    this.resolvedFontAsset = asset;
    this.styles.setLocal("fontFamily", asset);
    this.requestUpdate(DirtyFlag.All);
    this.getLayoutBoundaryRoot().requestUpdate(DirtyFlag.Layout);
  }
  onFontTextureLoaded(texture) {
    this.resolvedFontTexture = texture;
    this.styles.setLocal("fontTexture", texture);
    this.requestUpdate(DirtyFlag.Visual);
  }
  set(options) {
    if (!options) {
      return;
    }
    const nodeKind = {
      isBlock: this.isBlock,
      isInlineBlock: this.isInlineBlock,
      isText: this.isText
    };
    const result = this.styles.apply({ input: options, nodeKind });
    if (!result.hasChanges) {
      return;
    }
    if (options.padding !== void 0) {
      writeResolvedSpacing(
        this.styles.get("padding"),
        this.resolvedPaddingCache
      );
    }
    if (options.margin !== void 0) {
      writeResolvedSpacing(
        this.styles.get("margin"),
        this.resolvedMarginCache
      );
    }
    if (result.fontFamilyChanged && options.fontFamily) {
      this.context.fonts.setFontFamily(this, options.fontFamily);
    }
    if (result.fontTextureChanged && options.fontTexture) {
      this.context.fonts.setFontTexture(this, options.fontTexture);
    }
    if (this.parentUI && this.parentUI.getBestFit() !== BestFit.NONE) {
      this.parentUI.requestUpdate(DirtyFlag.Parse | DirtyFlag.Layout);
    }
    if (result.dirtyFlags !== DirtyFlag.None) {
      this.requestUpdate(result.dirtyFlags);
    }
    if (result.affectsOuterBox) {
      const target = this.parentUI ?? this;
      target.getLayoutBoundaryRoot().requestUpdate(DirtyFlag.Layout);
    } else if (result.propagateLayoutToRoot) {
      this.getLayoutBoundaryRoot().requestUpdate(DirtyFlag.Layout);
    }
  }
  setupState(definition) {
    this.stateController.setupState(definition);
  }
  hasState(stateName) {
    return this.stateController.hasState(stateName);
  }
  setState(stateName) {
    const transition = this.stateController.transitionTo(stateName);
    if (!transition.changed) {
      return;
    }
    if (transition.onSet) {
      transition.onSet();
    }
    if (!transition.attributes) {
      return;
    }
    if (transition.transition && transition.transition.duration > 0) {
      const immediate = this.transitions.start({
        styles: this.styles,
        attributes: transition.attributes,
        transition: transition.transition
      });
      if (immediate) {
        this.set(immediate);
      }
      if (this.transitions.hasActive) {
        this.context.scheduler.registerActiveTransition(this);
      }
      return;
    }
    this.transitions.cancel();
    this.context.scheduler.unregisterActiveTransition(this);
    this.set(transition.attributes);
  }
  stepTransitions(deltaSeconds) {
    const result = this.transitions.step(deltaSeconds);
    if (result.hasValues) {
      this.set(result.values);
      this.requestUpdate(DirtyFlag.Visual);
    }
    return result.hasActive;
  }
  requestUpdate(flags) {
    this.context.scheduler.requestUpdate({ node: this, flags });
  }
  update(updateParsing = false, updateLayout = false, updateInner = false) {
    let flags = DirtyFlag.None;
    if (updateParsing) {
      flags |= DirtyFlag.Parse;
    }
    if (updateLayout) {
      flags |= DirtyFlag.Layout;
    }
    if (updateInner) {
      flags |= DirtyFlag.Visual;
    }
    this.requestUpdate(flags);
  }
  add(...objects) {
    const result = super.add(...objects);
    const addedUINodes = [];
    for (const obj of objects) {
      if (obj instanceof UINode) {
        addedUINodes.push(obj);
      }
    }
    if (addedUINodes.length === 0) {
      return result;
    }
    this.rebuildChildrenLists();
    for (const child of addedUINodes) {
      child.requestUpdate(DirtyFlag.All);
    }
    if (this.getBestFit() !== BestFit.NONE) {
      this.requestUpdate(DirtyFlag.Parse | DirtyFlag.Layout);
    }
    this.getLayoutBoundaryRoot().requestUpdate(DirtyFlag.Layout);
    return result;
  }
  remove(...objects) {
    let hasRemovedUINode = false;
    for (const obj of objects) {
      if (obj instanceof UINode) {
        hasRemovedUINode = true;
        break;
      }
    }
    const result = super.remove(...objects);
    if (!hasRemovedUINode) {
      return result;
    }
    this.rebuildChildrenLists();
    if (this.getBestFit() !== BestFit.NONE) {
      this.requestUpdate(DirtyFlag.Parse | DirtyFlag.Layout);
    }
    this.getLayoutBoundaryRoot().requestUpdate(DirtyFlag.Layout);
    return result;
  }
  measureLayout() {
  }
  applyPositionFromParent() {
    var _a, _b;
    const targetPos = (_b = (_a = this.parentUI) == null ? void 0 : _a.childrenPos) == null ? void 0 : _b.get(this.id);
    if (targetPos) {
      this.position.x = targetPos.x;
      this.position.y = targetPos.y;
    }
  }
  onAfterUpdate() {
  }
  dispose() {
    this.traverse((obj) => {
      var _a, _b;
      if (obj instanceof UINode) {
        obj.transitions.cancel();
        obj.context.scheduler.unregister(obj);
        obj.context.fonts.unregister(obj.id);
        obj.stateController.clear();
      }
      const disposableObj = obj;
      if ((_a = disposableObj.material) == null ? void 0 : _a.dispose) {
        disposableObj.material.dispose();
      }
      if (((_b = disposableObj.geometry) == null ? void 0 : _b.dispose) && !isSharedGeometry(disposableObj.geometry)) {
        disposableObj.geometry.dispose();
      }
    });
  }
  clear() {
    this.dispose();
    return this;
  }
  rebuildParentUI() {
    if (this.parent instanceof UINode) {
      this.parentUI = this.parent;
      this.styles.setParent(this.parent.styles);
    } else {
      this.parentUI = null;
      this.styles.setParent(null);
    }
    this.hasLayoutSize = false;
    this.layoutWidth = this.measuredWidth;
    this.layoutHeight = this.measuredHeight;
  }
  onChildrenListsRebuilt() {
  }
  rebuildChildrenLists() {
    this.childrenUIs = [];
    this.childrenBoxes = [];
    this.childrenTexts = [];
    this.childrenInlines = [];
    for (const child of this.children) {
      if (!(child instanceof UINode)) {
        continue;
      }
      this.childrenUIs.push(child);
      if (child.isBoxComponent) {
        this.childrenBoxes.push(child);
      }
      if (child.isText) {
        this.childrenTexts.push(child);
      }
      if (child.isInline) {
        this.childrenInlines.push(child);
      }
    }
    this.onChildrenListsRebuilt();
  }
}
const ZERO_SPACING = Object.freeze({
  top: 0,
  right: 0,
  bottom: 0,
  left: 0
});
class Block extends UINode {
  constructor(options) {
    super(options);
    __publicField(this, "isBlock", true);
    __publicField(this, "isBoxComponent", true);
    __publicField(this, "size", new Vector2(1, 1));
    __publicField(this, "materials");
    __publicField(this, "frame");
    __publicField(this, "childrenPos", /* @__PURE__ */ new Map());
    __publicField(this, "lines");
    __publicField(this, "layoutBoxInputsBuffer", []);
    __publicField(this, "anonymousRuns", []);
    __publicField(this, "anonymousRunsMeasuredWidth", -1);
    __publicField(this, "lastBestFitWidth", -1);
    __publicField(this, "lastBestFitHeight", -1);
    this.materials = new MaterialController(this.styles);
    this.frame = new Frame(this.materials.getBackgroundMaterial());
    this.frame.onBeforeRender = () => {
      this.materials.setClippingPlanes(this.getClippingPlanes());
    };
    this.add(this.frame);
    this.set(options);
    this.requestUpdate(DirtyFlag.Layout);
  }
  getWidth() {
    if (this.hasLayoutSize && !this.context.scheduler.hasPendingFlag(this.id, DirtyFlag.Layout)) {
      return this.layoutWidth;
    }
    const localWidth = this.styles.getLocal("width");
    const minW = this.styles.getLocal("minWidth");
    const maxW = this.styles.getLocal("maxWidth");
    if (localWidth !== void 0) {
      return clampDimension({ value: localWidth, min: minW, max: maxW });
    }
    const pad = this.getResolvedPadding();
    const padX = pad.left + pad.right;
    if (this.childrenBoxes.length > 0 && this.childrenInlines.length > 0) {
      const mixedWidth = this.measureMixedContentSize(false).width;
      return clampDimension({
        value: mixedWidth + padX,
        min: minW,
        max: maxW
      });
    }
    if (this.childrenBoxes.length === 0 && this.childrenInlines.length > 0) {
      const inlineWidth = this.measureHomogeneousInlineSize().width;
      return clampDimension({
        value: inlineWidth + padX,
        min: minW,
        max: maxW
      });
    }
    if (this.isGridLayout()) {
      const gridSize = this.measureGridBoxesSize(false);
      return clampDimension({
        value: gridSize.width + padX,
        min: minW,
        max: maxW
      });
    }
    if (this.childrenBoxes.length > 0 && this.getFlexWrap() !== FlexWrap.NOWRAP) {
      const wrapped = this.measureWrappedBoxesSize(false);
      return clampDimension({
        value: wrapped.width + padX,
        min: minW,
        max: maxW
      });
    }
    return clampDimension({
      value: this.computeIntrinsicInnerWidth(false) + padX,
      min: minW,
      max: maxW
    });
  }
  getHeight() {
    if (this.hasLayoutSize && !this.context.scheduler.hasPendingFlag(this.id, DirtyFlag.Layout)) {
      return this.layoutHeight;
    }
    const localHeight = this.styles.getLocal("height");
    const minH = this.styles.getLocal("minHeight");
    const maxH = this.styles.getLocal("maxHeight");
    if (localHeight !== void 0) {
      return clampDimension({ value: localHeight, min: minH, max: maxH });
    }
    const pad = this.getResolvedPadding();
    const padY = pad.top + pad.bottom;
    if (this.childrenBoxes.length > 0 && this.childrenInlines.length > 0) {
      const mixedHeight = this.measureMixedContentSize(false).height;
      return clampDimension({
        value: mixedHeight + padY,
        min: minH,
        max: maxH
      });
    }
    if (this.childrenBoxes.length === 0 && this.childrenInlines.length > 0) {
      const inlineHeight = this.measureHomogeneousInlineSize().height;
      return clampDimension({
        value: inlineHeight + padY,
        min: minH,
        max: maxH
      });
    }
    if (this.isGridLayout()) {
      const gridSize = this.measureGridBoxesSize(false);
      return clampDimension({
        value: gridSize.height + padY,
        min: minH,
        max: maxH
      });
    }
    if (this.childrenBoxes.length > 0 && this.getFlexWrap() !== FlexWrap.NOWRAP) {
      const wrapped = this.measureWrappedBoxesSize(false);
      return clampDimension({
        value: wrapped.height + padY,
        min: minH,
        max: maxH
      });
    }
    return clampDimension({
      value: this.computeIntrinsicInnerHeight(false) + padY,
      min: minH,
      max: maxH
    });
  }
  getInnerWidth() {
    const direction = this.getContentDirection();
    const isRow = direction === ContentDirection.ROW || direction === ContentDirection.ROW_REVERSE;
    const localWidth = this.styles.getLocal("width");
    if (isRow && localWidth !== void 0) {
      const pad = this.getResolvedPadding();
      return localWidth - pad.left - pad.right;
    }
    return this.computeIntrinsicInnerWidth(false);
  }
  getInnerHeight() {
    const direction = this.getContentDirection();
    const isRow = direction === ContentDirection.ROW || direction === ContentDirection.ROW_REVERSE;
    const localHeight = this.styles.getLocal("height");
    if (!isRow && localHeight !== void 0) {
      const pad = this.getResolvedPadding();
      return localHeight - pad.top - pad.bottom;
    }
    return this.computeIntrinsicInnerHeight(false);
  }
  measureLayout() {
    const localWidth = this.styles.getLocal("width");
    const localHeight = this.styles.getLocal("height");
    const minW = this.styles.getLocal("minWidth");
    const maxW = this.styles.getLocal("maxWidth");
    const minH = this.styles.getLocal("minHeight");
    const maxH = this.styles.getLocal("maxHeight");
    const pad = this.getResolvedPadding();
    const padX = pad.left + pad.right;
    const padY = pad.top + pad.bottom;
    let rawWidth;
    let rawHeight;
    if (this.childrenBoxes.length > 0 && this.childrenInlines.length > 0) {
      const mixedSize = this.measureMixedContentSize(true);
      rawWidth = localWidth ?? mixedSize.width + padX;
      rawHeight = localHeight ?? mixedSize.height + padY;
    } else if (localWidth !== void 0 && localHeight !== void 0) {
      this.anonymousRuns.length = 0;
      this.anonymousRunsMeasuredWidth = -1;
      rawWidth = localWidth;
      rawHeight = localHeight;
    } else if (this.childrenBoxes.length === 0 && this.childrenInlines.length > 0) {
      this.anonymousRuns.length = 0;
      this.anonymousRunsMeasuredWidth = -1;
      const inlineSize = this.measureHomogeneousInlineSize();
      rawWidth = localWidth ?? inlineSize.width + padX;
      rawHeight = localHeight ?? inlineSize.height + padY;
    } else if (this.isGridLayout()) {
      this.anonymousRuns.length = 0;
      this.anonymousRunsMeasuredWidth = -1;
      const gridSize = this.measureGridBoxesSize(true);
      rawWidth = localWidth ?? gridSize.width + padX;
      rawHeight = localHeight ?? gridSize.height + padY;
    } else if (this.childrenBoxes.length > 0 && this.getFlexWrap() !== FlexWrap.NOWRAP) {
      this.anonymousRuns.length = 0;
      this.anonymousRunsMeasuredWidth = -1;
      const wrapped = this.measureWrappedBoxesSize(true);
      rawWidth = localWidth ?? wrapped.width + padX;
      rawHeight = localHeight ?? wrapped.height + padY;
    } else {
      this.anonymousRuns.length = 0;
      this.anonymousRunsMeasuredWidth = -1;
      rawWidth = localWidth !== void 0 ? localWidth : this.computeIntrinsicInnerWidth(true) + padX;
      rawHeight = localHeight !== void 0 ? localHeight : this.computeIntrinsicInnerHeight(true) + padY;
    }
    this.measuredWidth = clampDimension({
      value: rawWidth,
      min: minW,
      max: maxW
    });
    this.measuredHeight = clampDimension({
      value: rawHeight,
      min: minH,
      max: maxH
    });
    this.layoutWidth = this.measuredWidth;
    this.layoutHeight = this.measuredHeight;
    this.hasLayoutSize = true;
  }
  parseParams() {
    const bestFit = this.getBestFit();
    const inlineChildren = this.childrenInlines;
    if (bestFit !== BestFit.NONE && this.childrenTexts.length > 0) {
      this.ensureInlineBlocksParsed(inlineChildren);
      const pad = this.getResolvedPadding();
      const innerWidth = this.getWidth() - pad.left - pad.right;
      const innerHeight = this.getHeight() - pad.top - pad.bottom;
      if (innerWidth > 0 && innerHeight > 0) {
        const applied = this.applyBestFit({
          mode: bestFit,
          inlineChildren,
          innerWidth,
          innerHeight
        });
        this.lastBestFitWidth = applied ? innerWidth : -1;
        this.lastBestFitHeight = applied ? innerHeight : -1;
        for (const child of this.childrenTexts) {
          this.context.scheduler.clearPendingFlags(child.id, DirtyFlag.Parse);
        }
      } else {
        this.lastBestFitWidth = -1;
        this.lastBestFitHeight = -1;
      }
    } else {
      this.lastBestFitWidth = -1;
      this.lastBestFitHeight = -1;
      for (const child of this.childrenTexts) {
        if (child.fitFontSize !== void 0) {
          child.fitFontSize = void 0;
          child.requestUpdate(DirtyFlag.Parse);
        }
      }
    }
  }
  updateLayout() {
    if (!this.hasLayoutSize) {
      this.measureLayout();
    }
    const width = this.layoutWidth;
    const height = this.layoutHeight;
    if (!width || !height) {
      console.warn(
        "Block got no dimension from its parameters or from children parameters"
      );
      return;
    }
    const depth = this.getParentsNumber();
    this.size.set(width, height);
    this.frame.scale.set(width, height, 1);
    this.materials.updateBackgroundUniforms(this.size);
    this.materials.updateDepthLayer(depth);
    this.frame.renderOrder = depth * 2;
    if (this.autoLayout) {
      this.applyPositionFromParent();
    }
    const bestFit = this.getBestFit();
    let bestFitRanInUpdate = false;
    if (bestFit !== BestFit.NONE && this.childrenTexts.length > 0) {
      const pad = this.getResolvedPadding();
      const innerWidth = width - pad.left - pad.right;
      const innerHeight = height - pad.top - pad.bottom;
      if (innerWidth > 0 && innerHeight > 0 && (innerWidth !== this.lastBestFitWidth || innerHeight !== this.lastBestFitHeight)) {
        const inlineChildren = this.childrenInlines;
        this.ensureInlineBlocksParsed(inlineChildren);
        const applied = this.applyBestFit({
          mode: bestFit,
          inlineChildren,
          innerWidth,
          innerHeight
        });
        this.lastBestFitWidth = applied ? innerWidth : -1;
        this.lastBestFitHeight = applied ? innerHeight : -1;
        bestFitRanInUpdate = applied;
      }
    }
    if (this.childrenBoxes.length > 0 && this.childrenInlines.length > 0) {
      this.computeMixedLayout(bestFitRanInUpdate);
    } else {
      if (this.childrenInlines.length > 0) {
        const isStretchedAutoHeight = this.styles.getLocal("height") === void 0 && this.layoutWidth !== this.measuredWidth && this.layoutHeight === this.measuredHeight;
        if (isStretchedAutoHeight) {
          const pad = this.getResolvedPadding();
          const innerW = Math.max(0, this.layoutWidth - pad.left - pad.right);
          const measuredLines = computeInlineLines({
            innerWidth: innerW,
            interLine: this.getInterLine(),
            whiteSpace: this.getWhiteSpace(),
            children: this.toInlineChildSources()
          });
          const nextHeight = clampDimension({
            value: Math.abs(measuredLines.height) + pad.top + pad.bottom,
            min: this.styles.getLocal("minHeight"),
            max: this.styles.getLocal("maxHeight")
          });
          if (nextHeight !== this.layoutHeight && nextHeight > 0) {
            this.layoutHeight = nextHeight;
            this.size.set(this.layoutWidth, this.layoutHeight);
            this.frame.scale.set(this.layoutWidth, this.layoutHeight, 1);
            this.materials.updateBackgroundUniforms(this.size);
          }
        }
        this.computeInlinesPosition();
      }
      this.computeChildrenPosition();
    }
    if (this.parentUI) {
      this.position.z = this.getOffset();
    }
  }
  updateInner() {
    if (this.parentUI) {
      this.position.z = this.getOffset();
    }
    this.materials.updateBackgroundUniforms(this.size);
  }
  dispose() {
    this.anonymousRuns.length = 0;
    this.anonymousRunsMeasuredWidth = -1;
    super.dispose();
    this.materials.dispose();
  }
  onChildrenListsRebuilt() {
    this.anonymousRuns.length = 0;
    this.anonymousRunsMeasuredWidth = -1;
  }
  computeChildrenPosition() {
    if (this.childrenBoxes.length === 0) {
      this.childrenPos.clear();
      return;
    }
    const inputs = this.fillLayoutBoxInputsBuffer(true);
    if (this.isGridLayout()) {
      const gap = this.getGap();
      computeGridChildrenLayout({
        containerWidth: this.layoutWidth,
        containerHeight: this.layoutHeight,
        padding: this.getResolvedPadding(),
        columnGap: this.getColumnGap() ?? gap,
        rowGap: this.getRowGap() ?? gap,
        gridTemplateColumns: this.getGridTemplateColumns(),
        gridTemplateRows: this.getGridTemplateRows(),
        gridAutoColumns: this.getGridAutoColumns(),
        gridAutoRows: this.getGridAutoRows(),
        gridAutoFlow: this.getGridAutoFlow(),
        justifyContent: this.getJustifyContent(),
        alignContent: this.getAlignContent(),
        justifyItems: this.getJustifyItems(),
        alignItems: this.styles.getLocal("alignItems") ?? AlignItems.STRETCH,
        children: inputs,
        out: this.childrenPos
      });
    } else {
      computeBlockChildrenLayout({
        containerWidth: this.layoutWidth,
        containerHeight: this.layoutHeight,
        padding: this.getResolvedPadding(),
        gap: this.getGap(),
        contentDirection: this.getContentDirection(),
        justifyContent: this.getJustifyContent(),
        alignItems: this.getAlignItems(),
        flexWrap: this.getFlexWrap(),
        children: inputs,
        out: this.childrenPos
      });
    }
    for (let i = 0; i < this.childrenBoxes.length; i++) {
      const child = this.childrenBoxes[i];
      const slot = this.childrenPos.get(child.id);
      if (slot) {
        child.applyStretchedLayoutSize(slot.width, slot.height);
      }
    }
  }
  computeInlinesPosition() {
    const pad = this.getResolvedPadding();
    const innerWidth = this.layoutWidth - pad.left - pad.right;
    const innerHeight = this.layoutHeight - pad.top - pad.bottom;
    const lines = computeInlinesLayout({
      innerWidth,
      innerHeight,
      interLine: this.getInterLine(),
      justifyContent: this.getJustifyContent(),
      textAlign: this.getTextAlign(),
      whiteSpace: this.getWhiteSpace(),
      children: this.toInlineChildSources()
    });
    const shiftX = (pad.left - pad.right) / 2;
    const shiftY = (pad.bottom - pad.top) / 2;
    if (shiftX !== 0 || shiftY !== 0) {
      for (const line of lines) {
        line.x += shiftX;
        line.y += shiftY;
        for (const inline of line) {
          inline.offsetX += shiftX;
          inline.offsetY += shiftY;
        }
      }
    }
    this.lines = lines;
  }
  computeIntrinsicInnerWidth(useMeasured) {
    const direction = this.getContentDirection();
    const isRow = direction === ContentDirection.ROW || direction === ContentDirection.ROW_REVERSE;
    if (isRow) {
      let total = 0;
      for (let i = 0; i < this.childrenBoxes.length; i++) {
        const child = this.childrenBoxes[i];
        const margin = child.getResolvedMargin();
        const childW = useMeasured ? child.getMeasuredWidth() : child.getWidth();
        total += childW + margin.left + margin.right;
      }
      return total + computeGapTotal(this.childrenBoxes.length, this.getGap());
    }
    let max = 0;
    for (let i = 0; i < this.childrenBoxes.length; i++) {
      const child = this.childrenBoxes[i];
      const margin = child.getResolvedMargin();
      const childW = useMeasured ? child.getMeasuredWidth() : child.getWidth();
      const candidate = childW + margin.left + margin.right;
      if (candidate > max) {
        max = candidate;
      }
    }
    return max;
  }
  computeIntrinsicInnerHeight(useMeasured) {
    const direction = this.getContentDirection();
    const isRow = direction === ContentDirection.ROW || direction === ContentDirection.ROW_REVERSE;
    if (isRow) {
      let max = 0;
      for (let i = 0; i < this.childrenBoxes.length; i++) {
        const child = this.childrenBoxes[i];
        const margin = child.getResolvedMargin();
        const childH = useMeasured ? child.getMeasuredHeight() : child.getHeight();
        const candidate = childH + margin.top + margin.bottom;
        if (candidate > max) {
          max = candidate;
        }
      }
      return max;
    }
    let total = 0;
    for (let i = 0; i < this.childrenBoxes.length; i++) {
      const child = this.childrenBoxes[i];
      const margin = child.getResolvedMargin();
      const childH = useMeasured ? child.getMeasuredHeight() : child.getHeight();
      total += childH + margin.top + margin.bottom;
    }
    return total + computeGapTotal(this.childrenBoxes.length, this.getGap());
  }
  fillLayoutBoxInputsBuffer(useMeasured) {
    const count = this.childrenBoxes.length;
    const buffer = this.layoutBoxInputsBuffer;
    buffer.length = count;
    for (let i = 0; i < count; i++) {
      const child = this.childrenBoxes[i];
      const margin = child.getResolvedMargin();
      const width = useMeasured ? child.getMeasuredWidth() : child.getWidth();
      const height = useMeasured ? child.getMeasuredHeight() : child.getHeight();
      const hasExplicitWidth = child.styles.getLocal("width") !== void 0;
      const hasExplicitHeight = child.styles.getLocal("height") !== void 0;
      const minWidth = child.styles.getLocal("minWidth");
      const maxWidth = child.styles.getLocal("maxWidth");
      const minHeight = child.styles.getLocal("minHeight");
      const maxHeight = child.styles.getLocal("maxHeight");
      const flexGrow = child.getFlexGrow();
      const flexShrink = child.getFlexShrink();
      const alignSelf = child.getAlignSelf();
      const gridColumn = child.getGridColumn();
      const gridRow = child.getGridRow();
      const justifySelf = child.getJustifySelf();
      const existing = buffer[i];
      if (existing) {
        existing.id = child.id;
        existing.width = width;
        existing.height = height;
        existing.margin = margin;
        existing.hasExplicitWidth = hasExplicitWidth;
        existing.hasExplicitHeight = hasExplicitHeight;
        existing.minWidth = minWidth;
        existing.maxWidth = maxWidth;
        existing.minHeight = minHeight;
        existing.maxHeight = maxHeight;
        existing.flexGrow = flexGrow;
        existing.flexShrink = flexShrink;
        existing.alignSelf = alignSelf;
        existing.gridColumn = gridColumn;
        existing.gridRow = gridRow;
        existing.justifySelf = justifySelf;
      } else {
        buffer[i] = {
          id: child.id,
          width,
          height,
          margin,
          hasExplicitWidth,
          hasExplicitHeight,
          minWidth,
          maxWidth,
          minHeight,
          maxHeight,
          flexGrow,
          flexShrink,
          alignSelf,
          gridColumn,
          gridRow,
          justifySelf
        };
      }
    }
    return buffer;
  }
  isGridLayout() {
    return this.getDisplay() === Display.GRID;
  }
  measureGridBoxesSize(useMeasured) {
    const pad = this.getResolvedPadding();
    const gap = this.getGap();
    const inputs = this.fillLayoutBoxInputsBuffer(useMeasured);
    return measureGridSize({
      availableWidth: this.resolveAvailableInlineWidth(),
      availableHeight: this.resolveAvailablePrimaryHeight(pad),
      columnGap: this.getColumnGap() ?? gap,
      rowGap: this.getRowGap() ?? gap,
      gridTemplateColumns: this.getGridTemplateColumns(),
      gridTemplateRows: this.getGridTemplateRows(),
      gridAutoColumns: this.getGridAutoColumns(),
      gridAutoRows: this.getGridAutoRows(),
      gridAutoFlow: this.getGridAutoFlow(),
      children: inputs
    });
  }
  measureWrappedBoxesSize(useMeasured) {
    const direction = this.getContentDirection();
    const isRow = direction === ContentDirection.ROW || direction === ContentDirection.ROW_REVERSE;
    const pad = this.getResolvedPadding();
    const maxPrimary = isRow ? this.resolveAvailableInlineWidth() : this.resolveAvailablePrimaryHeight(pad);
    const inputs = this.fillLayoutBoxInputsBuffer(useMeasured);
    const wrapped = measureWrappedBlockSize({
      children: inputs,
      maxPrimary,
      gap: this.getGap(),
      isRow
    });
    return isRow ? { width: wrapped.primary, height: wrapped.cross } : { width: wrapped.cross, height: wrapped.primary };
  }
  resolveAvailablePrimaryHeight(pad) {
    const padY = pad.top + pad.bottom;
    const localHeight = this.styles.getLocal("height");
    const minH = this.styles.getLocal("minHeight");
    const maxH = this.styles.getLocal("maxHeight");
    if (localHeight !== void 0) {
      const clampedH = clampDimension({
        value: localHeight,
        min: minH,
        max: maxH
      });
      return Math.max(0, clampedH - padY);
    }
    if (maxH !== void 0) {
      const effectiveMax = minH !== void 0 && minH > maxH ? minH : maxH;
      return Math.max(0, effectiveMax - padY);
    }
    return Number.POSITIVE_INFINITY;
  }
  resolveAvailableInlineWidth() {
    var _a;
    const pad = this.getResolvedPadding();
    const padX = pad.left + pad.right;
    const localWidth = this.styles.getLocal("width");
    const minW = this.styles.getLocal("minWidth");
    const maxW = this.styles.getLocal("maxWidth");
    if (localWidth !== void 0) {
      const clampedW = clampDimension({
        value: localWidth,
        min: minW,
        max: maxW
      });
      return Math.max(0, clampedW - padX);
    }
    if (maxW !== void 0) {
      const effectiveMax = minW !== void 0 && minW > maxW ? minW : maxW;
      return Math.max(0, effectiveMax - padX);
    }
    if ((_a = this.parentUI) == null ? void 0 : _a.isBlock) {
      const parent = this.parentUI;
      if (!parent.isGridLayout()) {
        const parentDir = parent.getContentDirection();
        const isParentColumn = parentDir === ContentDirection.COLUMN || parentDir === ContentDirection.COLUMN_REVERSE;
        if (isParentColumn) {
          const parentAvailW = parent.resolveAvailableInlineWidth();
          if (Number.isFinite(parentAvailW)) {
            const margin = this.getResolvedMargin();
            const bounded = Math.max(
              0,
              parentAvailW - margin.left - margin.right
            );
            const clampedW = minW !== void 0 && bounded < minW ? minW : bounded;
            return Math.max(0, clampedW - padX);
          }
        }
      }
    }
    return Number.POSITIVE_INFINITY;
  }
  measureHomogeneousInlineSize() {
    const inlineChildren = this.childrenInlines;
    this.ensureInlineBlocksParsed(inlineChildren);
    const lines = computeInlineLines({
      innerWidth: this.resolveAvailableInlineWidth(),
      interLine: this.getInterLine(),
      whiteSpace: this.getWhiteSpace(),
      children: this.toInlineChildSources()
    });
    return {
      width: lines.width,
      height: Math.abs(lines.height)
    };
  }
  measureMixedContentSize(useMeasured, explicitInlineWidth) {
    const inlineWidth = explicitInlineWidth ?? this.resolveAvailableInlineWidth();
    const runs = this.buildMeasuredMixedRuns(inlineWidth);
    const direction = this.getContentDirection();
    const isRow = direction === ContentDirection.ROW || direction === ContentDirection.ROW_REVERSE;
    if (this.isGridLayout()) {
      const pad = this.getResolvedPadding();
      const gap = this.getGap();
      const inputs = this.fillMixedLayoutInputsBuffer({
        runs,
        useMeasured,
        isRow: false
      });
      return measureGridSize({
        availableWidth: inlineWidth,
        availableHeight: this.resolveAvailablePrimaryHeight(pad),
        columnGap: this.getColumnGap() ?? gap,
        rowGap: this.getRowGap() ?? gap,
        gridTemplateColumns: this.getGridTemplateColumns(),
        gridTemplateRows: this.getGridTemplateRows(),
        gridAutoColumns: this.getGridAutoColumns(),
        gridAutoRows: this.getGridAutoRows(),
        gridAutoFlow: this.getGridAutoFlow(),
        children: inputs
      });
    }
    if (this.getFlexWrap() !== FlexWrap.NOWRAP) {
      const pad = this.getResolvedPadding();
      const maxPrimary = isRow ? inlineWidth : this.resolveAvailablePrimaryHeight(pad);
      const inputs = this.fillMixedLayoutInputsBuffer({
        runs,
        useMeasured,
        isRow
      });
      const wrapped = measureWrappedBlockSize({
        children: inputs,
        maxPrimary,
        gap: this.getGap(),
        isRow
      });
      return isRow ? { width: wrapped.primary, height: wrapped.cross } : { width: wrapped.cross, height: wrapped.primary };
    }
    let totalPrimary = 0;
    let maxCross = 0;
    let flowCount = 0;
    let runIndex = 0;
    let inRun = false;
    for (let i = 0; i < this.childrenUIs.length; i++) {
      const child = this.childrenUIs[i];
      if (child.isInline) {
        if (!inRun) {
          const run = runs[runIndex++];
          inRun = true;
          flowCount += 1;
          if (isRow) {
            totalPrimary += run.width;
            if (run.height > maxCross) {
              maxCross = run.height;
            }
          } else {
            totalPrimary += run.height;
            if (run.width > maxCross) {
              maxCross = run.width;
            }
          }
        }
        continue;
      }
      inRun = false;
      if (!child.isBoxComponent) {
        continue;
      }
      const margin = child.getResolvedMargin();
      const childW = useMeasured ? child.getMeasuredWidth() : child.getWidth();
      const childH = useMeasured ? child.getMeasuredHeight() : child.getHeight();
      const w = childW + margin.left + margin.right;
      const h = childH + margin.top + margin.bottom;
      flowCount += 1;
      if (isRow) {
        totalPrimary += w;
        if (h > maxCross) {
          maxCross = h;
        }
      } else {
        totalPrimary += h;
        if (w > maxCross) {
          maxCross = w;
        }
      }
    }
    totalPrimary += computeGapTotal(flowCount, this.getGap());
    return isRow ? { width: totalPrimary, height: maxCross } : { width: maxCross, height: totalPrimary };
  }
  fillMixedLayoutInputsBuffer(params) {
    const { runs, useMeasured, isRow } = params;
    const buffer = this.layoutBoxInputsBuffer;
    let bufferIndex = 0;
    let runIndex = 0;
    let inRun = false;
    for (let i = 0; i < this.childrenUIs.length; i++) {
      const child = this.childrenUIs[i];
      if (child.isInline) {
        if (!inRun) {
          const run = runs[runIndex++];
          inRun = true;
          this.writeBufferEntry(bufferIndex++, {
            id: run.id,
            width: run.width,
            height: run.height,
            margin: ZERO_SPACING,
            hasExplicitWidth: isRow,
            hasExplicitHeight: true
          });
        }
        continue;
      }
      inRun = false;
      if (!child.isBoxComponent) {
        continue;
      }
      const width = useMeasured ? child.getMeasuredWidth() : child.getWidth();
      const height = useMeasured ? child.getMeasuredHeight() : child.getHeight();
      this.writeBufferEntry(bufferIndex++, {
        id: child.id,
        width,
        height,
        margin: child.getResolvedMargin(),
        hasExplicitWidth: child.styles.getLocal("width") !== void 0,
        hasExplicitHeight: child.styles.getLocal("height") !== void 0,
        minWidth: child.styles.getLocal("minWidth"),
        maxWidth: child.styles.getLocal("maxWidth"),
        minHeight: child.styles.getLocal("minHeight"),
        maxHeight: child.styles.getLocal("maxHeight"),
        flexGrow: child.getFlexGrow(),
        flexShrink: child.getFlexShrink(),
        alignSelf: child.getAlignSelf(),
        gridColumn: child.getGridColumn(),
        gridRow: child.getGridRow(),
        justifySelf: child.getJustifySelf()
      });
    }
    buffer.length = bufferIndex;
    return buffer;
  }
  buildMeasuredMixedRuns(availableInlineWidth) {
    const runs = [];
    let currentRun = null;
    let nextSyntheticId = -1;
    for (let i = 0; i < this.childrenUIs.length; i++) {
      const child = this.childrenUIs[i];
      if (child.isInline) {
        if (!currentRun) {
          currentRun = {
            id: nextSyntheticId--,
            children: [],
            width: 0,
            height: 0
          };
          runs.push(currentRun);
        }
        currentRun.children.push(child);
      } else {
        currentRun = null;
      }
    }
    for (let i = 0; i < runs.length; i++) {
      const run = runs[i];
      this.ensureInlineBlocksParsed(run.children);
      const lines = computeInlineLines({
        innerWidth: availableInlineWidth,
        interLine: this.getInterLine(),
        whiteSpace: this.getWhiteSpace(),
        children: this.toInlineChildSources(run.children)
      });
      run.width = lines.width;
      run.height = Math.abs(lines.height);
    }
    this.anonymousRuns = runs;
    this.anonymousRunsMeasuredWidth = availableInlineWidth;
    return runs;
  }
  computeMixedLayout(forceRebuildRuns) {
    const pad = this.getResolvedPadding();
    const direction = this.getContentDirection();
    const isRow = direction === ContentDirection.ROW || direction === ContentDirection.ROW_REVERSE;
    const innerWidth = Math.max(0, this.layoutWidth - pad.left - pad.right);
    const widthChangedFromMeasure = this.layoutWidth !== this.measuredWidth;
    const needsRebuild = forceRebuildRuns || this.anonymousRuns.length === 0 || widthChangedFromMeasure && this.anonymousRunsMeasuredWidth !== innerWidth;
    if (needsRebuild) {
      if (widthChangedFromMeasure && this.styles.getLocal("height") === void 0 && this.layoutHeight === this.measuredHeight) {
        const resynced = this.measureMixedContentSize(true, innerWidth);
        const nextHeight = clampDimension({
          value: resynced.height + pad.top + pad.bottom,
          min: this.styles.getLocal("minHeight"),
          max: this.styles.getLocal("maxHeight")
        });
        if (nextHeight !== this.layoutHeight && nextHeight > 0) {
          this.layoutHeight = nextHeight;
          this.size.set(this.layoutWidth, this.layoutHeight);
          this.frame.scale.set(this.layoutWidth, this.layoutHeight, 1);
          this.materials.updateBackgroundUniforms(this.size);
        }
      } else {
        this.buildMeasuredMixedRuns(innerWidth);
      }
    }
    const runs = this.anonymousRuns;
    const buffer = this.fillMixedLayoutInputsBuffer({
      runs,
      useMeasured: true,
      isRow: this.isGridLayout() ? false : isRow
    });
    if (this.isGridLayout()) {
      const gap = this.getGap();
      computeGridChildrenLayout({
        containerWidth: this.layoutWidth,
        containerHeight: this.layoutHeight,
        padding: pad,
        columnGap: this.getColumnGap() ?? gap,
        rowGap: this.getRowGap() ?? gap,
        gridTemplateColumns: this.getGridTemplateColumns(),
        gridTemplateRows: this.getGridTemplateRows(),
        gridAutoColumns: this.getGridAutoColumns(),
        gridAutoRows: this.getGridAutoRows(),
        gridAutoFlow: this.getGridAutoFlow(),
        justifyContent: this.getJustifyContent(),
        alignContent: this.getAlignContent(),
        justifyItems: this.getJustifyItems(),
        alignItems: this.styles.getLocal("alignItems") ?? AlignItems.STRETCH,
        children: buffer,
        out: this.childrenPos
      });
    } else {
      computeBlockChildrenLayout({
        containerWidth: this.layoutWidth,
        containerHeight: this.layoutHeight,
        padding: pad,
        gap: this.getGap(),
        contentDirection: direction,
        justifyContent: this.getJustifyContent(),
        alignItems: this.getAlignItems(),
        flexWrap: this.getFlexWrap(),
        children: buffer,
        out: this.childrenPos
      });
    }
    for (let i = 0; i < this.childrenBoxes.length; i++) {
      const child = this.childrenBoxes[i];
      const slot = this.childrenPos.get(child.id);
      if (slot) {
        child.applyStretchedLayoutSize(slot.width, slot.height);
      }
    }
    const combinedLines = [];
    combinedLines.width = 0;
    combinedLines.height = 0;
    combinedLines.interLine = this.getInterLine();
    for (let i = 0; i < runs.length; i++) {
      const run = runs[i];
      const slot = this.childrenPos.get(run.id);
      if (!slot) {
        continue;
      }
      const runLines = computeInlinesLayout({
        innerWidth: slot.width ?? run.width,
        innerHeight: slot.height ?? run.height,
        interLine: this.getInterLine(),
        justifyContent: JustifyContent.CENTER,
        textAlign: this.getTextAlign(),
        whiteSpace: this.getWhiteSpace(),
        children: this.toInlineChildSources(run.children)
      });
      for (const line of runLines) {
        line.x += slot.x;
        line.y += slot.y;
        for (const inline of line) {
          inline.offsetX += slot.x;
          inline.offsetY += slot.y;
        }
        combinedLines.push(line);
      }
      if (runLines.width > combinedLines.width) {
        combinedLines.width = runLines.width;
      }
      combinedLines.height += runLines.height;
    }
    this.lines = combinedLines;
  }
  writeBufferEntry(index, entry) {
    const existing = this.layoutBoxInputsBuffer[index];
    if (existing) {
      existing.id = entry.id;
      existing.width = entry.width;
      existing.height = entry.height;
      existing.margin = entry.margin;
      existing.hasExplicitWidth = entry.hasExplicitWidth;
      existing.hasExplicitHeight = entry.hasExplicitHeight;
      existing.minWidth = entry.minWidth;
      existing.maxWidth = entry.maxWidth;
      existing.minHeight = entry.minHeight;
      existing.maxHeight = entry.maxHeight;
      existing.flexGrow = entry.flexGrow;
      existing.flexShrink = entry.flexShrink;
      existing.alignSelf = entry.alignSelf;
      existing.gridColumn = entry.gridColumn;
      existing.gridRow = entry.gridRow;
      existing.justifySelf = entry.justifySelf;
    } else {
      this.layoutBoxInputsBuffer[index] = entry;
    }
  }
  ensureInlineBlocksParsed(inlineChildren) {
    for (const child of inlineChildren) {
      if (child.isInlineBlock && (child.inlines === null || this.context.scheduler.hasPendingFlag(child.id, DirtyFlag.Parse))) {
        child.parseParams();
        this.context.scheduler.clearPendingFlags(child.id, DirtyFlag.Parse);
      }
    }
  }
  toInlineChildSources(inlineChildren = this.childrenInlines) {
    return inlineChildren.map((child) => ({
      isText: child.isText,
      isInlineBlock: child.isInlineBlock,
      inlines: child.inlines,
      fontSize: child.fitFontSize ?? child.getFontSize(),
      letterSpacing: child.getLetterSpacing(),
      whiteSpace: child.getWhiteSpace(),
      breakOn: child.getBreakOn()
    }));
  }
  applyBestFit(params) {
    const { mode, inlineChildren, innerWidth, innerHeight } = params;
    const firstText = inlineChildren.find((child) => child.isText);
    const hasMeasurableText = inlineChildren.some(
      (child) => child.isText && Boolean(child.content) && child.getFontAsset() !== null
    );
    if (!firstText || !hasMeasurableText) {
      for (const child of inlineChildren) {
        if (!child.isInlineBlock) {
          child.fitFontSize = void 0;
        }
      }
      return false;
    }
    const baseFontSize = firstText.getFontSize();
    const initialMultiplier = firstText.fitFontSize && baseFontSize > 0 ? firstText.fitFontSize / baseFontSize : 1;
    computeBestFit({
      mode,
      innerWidth,
      innerHeight,
      initialMultiplier,
      measureSize: (multiplier) => {
        for (const child of inlineChildren) {
          if (child.isInlineBlock || !child.calculateInlines) {
            continue;
          }
          child.fitFontSize = child.getFontSize() * multiplier;
          child.calculateInlines(child.fitFontSize);
        }
        const lines = computeInlineLines({
          innerWidth,
          interLine: this.getInterLine(),
          whiteSpace: this.getWhiteSpace(),
          children: this.toInlineChildSources()
        });
        return {
          width: lines.width,
          height: Math.abs(lines.height)
        };
      },
      resetToBaseSize: () => {
        var _a;
        for (const child of inlineChildren) {
          if (child.isInlineBlock) {
            continue;
          }
          child.fitFontSize = void 0;
          (_a = child.calculateInlines) == null ? void 0 : _a.call(child, child.getFontSize());
        }
      }
    });
    return true;
  }
}
class InlineBlock extends Block {
  constructor(options) {
    super((options == null ? void 0 : options.context) ? { context: options.context } : void 0);
    __publicField(this, "isBlock", false);
    __publicField(this, "isInlineBlock", true);
    __publicField(this, "isInline", true);
    __publicField(this, "isBoxComponent", false);
    __publicField(this, "inlines", null);
    this.set(options);
  }
  parseParams() {
    const localWidth = this.styles.getLocal("width");
    const localHeight = this.styles.getLocal("height");
    if (!localWidth) {
      console.warn(
        `inlineBlock has no width. Set to ${DEFAULT_INLINE_BLOCK_SIZE} by default`
      );
    }
    if (!localHeight) {
      console.warn(
        `inlineBlock has no height. Set to ${DEFAULT_INLINE_BLOCK_SIZE} by default`
      );
    }
    const boxWidth = clampDimension({
      value: localWidth ?? DEFAULT_INLINE_BLOCK_SIZE,
      min: this.styles.getLocal("minWidth"),
      max: this.styles.getLocal("maxWidth")
    });
    const boxHeight = clampDimension({
      value: localHeight ?? DEFAULT_INLINE_BLOCK_SIZE,
      min: this.styles.getLocal("minHeight"),
      max: this.styles.getLocal("maxHeight")
    });
    const margin = this.getResolvedMargin();
    const outerWidth = boxWidth + margin.left + margin.right;
    const outerHeight = boxHeight + margin.top + margin.bottom;
    const verticalAlign = this.getVerticalAlign();
    if (this.inlines && this.inlines.length > 0) {
      const box = this.inlines[0];
      box.width = outerWidth;
      box.height = outerHeight;
      box.anchor = 0;
      box.lineBreak = LineBreakKind.POSSIBLE;
      box.verticalAlign = verticalAlign;
    } else {
      this.inlines = [
        {
          width: outerWidth,
          height: outerHeight,
          anchor: 0,
          offsetX: 0,
          offsetY: 0,
          lineBreak: LineBreakKind.POSSIBLE,
          verticalAlign
        }
      ];
    }
  }
  measureLayout() {
    super.measureLayout();
    if (this.measuredWidth === 0) {
      this.measuredWidth = clampDimension({
        value: DEFAULT_INLINE_BLOCK_SIZE,
        min: this.styles.getLocal("minWidth"),
        max: this.styles.getLocal("maxWidth")
      });
      this.layoutWidth = this.measuredWidth;
    }
    if (this.measuredHeight === 0) {
      this.measuredHeight = clampDimension({
        value: DEFAULT_INLINE_BLOCK_SIZE,
        min: this.styles.getLocal("minHeight"),
        max: this.styles.getLocal("maxHeight")
      });
      this.layoutHeight = this.measuredHeight;
    }
  }
  updateLayout() {
    if (!this.hasLayoutSize) {
      this.measureLayout();
    }
    const width = this.layoutWidth;
    const height = this.layoutHeight;
    if (this.inlines && this.inlines.length > 0) {
      const box = this.inlines[0];
      const margin = this.getResolvedMargin();
      this.position.set(
        box.offsetX + margin.left + width / 2,
        box.offsetY + margin.bottom + height / 2,
        0
      );
    }
    const depth = this.getParentsNumber();
    this.size.set(width, height);
    this.frame.scale.set(width, height, 1);
    this.materials.updateBackgroundUniforms(this.size);
    this.materials.updateDepthLayer(depth);
    this.frame.renderOrder = depth * 2;
    if (this.childrenInlines.length > 0) {
      this.computeInlinesPosition();
    }
    this.computeChildrenPosition();
    this.position.z = this.getOffset();
  }
  updateInner() {
    this.position.z = this.getOffset();
    this.materials.updateBackgroundUniforms(this.size);
  }
}
const WHITESPACE_CHAR_REGEX = /\s/;
const SNAPSHOT_STRIDE = 4;
class Text extends UINode {
  constructor(options) {
    super(options);
    __publicField(this, "isText", true);
    __publicField(this, "isInline", true);
    __publicField(this, "materials");
    __publicField(this, "inlines", null);
    __publicField(this, "fitFontSize");
    __publicField(this, "textContent", null);
    __publicField(this, "activeTextType", null);
    __publicField(this, "uploadedInlinesRef", null);
    __publicField(this, "uploadedFontRef", null);
    __publicField(this, "uploadedGlyphSnapshot", new Float64Array(0));
    __publicField(this, "uploadedGlyphCount", 0);
    this.materials = new MaterialController(this.styles);
    this.set(options);
  }
  parseParams() {
    if (!this.parentUI || this.parentUI.getBestFit() === BestFit.NONE) {
      this.fitFontSize = void 0;
    }
    this.calculateInlines(this.fitFontSize ?? this.getFontSize());
  }
  updateLayout() {
    const font = this.getFontAsset();
    const textType = this.getTextType();
    const renderer = this.context.textRenderers.get(textType);
    if (this.inlines && font && renderer) {
      const needsMeshUpdate = this.hasGlyphLayoutChanged({
        inlines: this.inlines,
        font,
        textType
      });
      if (needsMeshUpdate) {
        const canReuse = this.textContent !== null && this.activeTextType === textType && typeof renderer.updateMesh === "function";
        let reused = false;
        if (canReuse && this.textContent && renderer.updateMesh) {
          reused = renderer.updateMesh({
            mesh: this.textContent,
            inlines: this.inlines,
            font
          });
        }
        if (!reused) {
          this.disposeTextMesh();
          const mesh = renderer.buildMesh({
            inlines: this.inlines,
            font,
            material: this.materials.getTextMaterial()
          });
          mesh.onBeforeRender = () => {
            this.materials.setClippingPlanes(this.getClippingPlanes());
          };
          this.textContent = mesh;
          this.activeTextType = textType;
          this.add(mesh);
        }
        this.recordUploadedGlyphSnapshot(this.inlines, font);
      }
      if (this.textContent) {
        const depth = this.getParentsNumber();
        this.textContent.renderOrder = depth * 2 + 1;
        this.materials.updateDepthLayer(depth);
        this.materials.updateTextUniforms({
          fontTexture: this.getFontTexture(),
          fontAsset: font
        });
      }
    } else if (this.textContent !== null && this.activeTextType === textType && font && (renderer == null ? void 0 : renderer.updateMesh)) {
      if (this.uploadedInlinesRef !== null || this.uploadedGlyphCount !== 0) {
        renderer.updateMesh({
          mesh: this.textContent,
          inlines: [],
          font
        });
        this.uploadedInlinesRef = null;
        this.uploadedGlyphCount = 0;
      }
    } else {
      this.disposeTextMesh();
    }
    this.position.z = this.getOffset();
  }
  updateInner() {
    this.position.z = this.getOffset();
    if (this.textContent) {
      this.materials.updateTextUniforms({
        fontTexture: this.getFontTexture(),
        fontAsset: this.getFontAsset()
      });
    }
  }
  calculateInlines(fontSize) {
    const rawContent = this.content;
    const font = this.getFontAsset();
    const breakChars = this.getBreakOn();
    const textType = this.getTextType();
    const whiteSpace = this.getWhiteSpace();
    if (!font) {
      if (!this.context.fonts.getFontOf(this)) {
        console.warn("no font was found");
      }
      return;
    }
    if (!rawContent) {
      this.inlines = null;
      return;
    }
    const renderer = this.context.textRenderers.get(textType);
    if (!renderer) {
      console.error(`'${textType}' is not a supported text type.`);
      return;
    }
    const processedContent = collapseWhitespaceOnString(rawContent, whiteSpace);
    const chars = Array.from(processedContent);
    const scaleMult = fontSize / font.json.info.size;
    const lineHeight = font.json.common.lineHeight * scaleMult;
    const lineBase = font.json.common.base * scaleMult;
    const glyphInfos = new Array(chars.length);
    for (let i = 0; i < chars.length; i++) {
      const glyph = chars[i];
      const dimensions = renderer.measureGlyph({ font, fontSize, glyph });
      let lineBreak = null;
      if (whiteSpace !== Whitespace.NOWRAP) {
        if (breakChars.includes(glyph) || WHITESPACE_CHAR_REGEX.test(glyph)) {
          lineBreak = LineBreakKind.POSSIBLE;
        }
      }
      if (glyph === "\n") {
        lineBreak = newlineBreakability(whiteSpace);
      }
      glyphInfos[i] = {
        height: dimensions.height,
        width: dimensions.width,
        anchor: dimensions.anchor,
        xadvance: dimensions.xadvance,
        xoffset: dimensions.xoffset,
        offsetX: 0,
        offsetY: 0,
        lineBreak,
        glyph,
        fontSize,
        lineHeight,
        lineBase
      };
    }
    if (this.getFontKerning() !== FontKerning.NONE) {
      for (let i = 1; i < glyphInfos.length; i++) {
        const glyphInfo = glyphInfos[i];
        const prevGlyph = glyphInfos[i - 1].glyph ?? "";
        const currentGlyph = glyphInfo.glyph ?? "";
        const kerning = renderer.getKerning({
          font,
          glyphPair: prevGlyph + currentGlyph
        });
        glyphInfo.kerning = kerning * scaleMult;
      }
    }
    this.inlines = glyphInfos;
  }
  dispose() {
    this.disposeTextMesh();
    super.dispose();
    this.materials.dispose();
  }
  hasGlyphLayoutChanged(params) {
    const { inlines, font, textType } = params;
    if (this.textContent === null || this.activeTextType !== textType || this.uploadedInlinesRef !== inlines || this.uploadedFontRef !== font || this.uploadedGlyphCount !== inlines.length) {
      return true;
    }
    const snapshot = this.uploadedGlyphSnapshot;
    for (let i = 0; i < inlines.length; i++) {
      const inline = inlines[i];
      const base = i * SNAPSHOT_STRIDE;
      if (snapshot[base] !== inline.offsetX || snapshot[base + 1] !== inline.offsetY || snapshot[base + 2] !== inline.width || snapshot[base + 3] !== inline.height) {
        return true;
      }
    }
    return false;
  }
  recordUploadedGlyphSnapshot(inlines, font) {
    const requiredLength = inlines.length * SNAPSHOT_STRIDE;
    if (this.uploadedGlyphSnapshot.length < requiredLength) {
      const nextLength = Math.max(
        requiredLength,
        this.uploadedGlyphSnapshot.length * 2
      );
      this.uploadedGlyphSnapshot = new Float64Array(nextLength);
    }
    const snapshot = this.uploadedGlyphSnapshot;
    for (let i = 0; i < inlines.length; i++) {
      const inline = inlines[i];
      const base = i * SNAPSHOT_STRIDE;
      snapshot[base] = inline.offsetX;
      snapshot[base + 1] = inline.offsetY;
      snapshot[base + 2] = inline.width;
      snapshot[base + 3] = inline.height;
    }
    this.uploadedInlinesRef = inlines;
    this.uploadedFontRef = font;
    this.uploadedGlyphCount = inlines.length;
  }
  disposeTextMesh() {
    if (!this.textContent) {
      return;
    }
    this.remove(this.textContent);
    this.textContent.geometry.dispose();
    this.textContent = null;
    this.activeTextType = null;
    this.uploadedInlinesRef = null;
    this.uploadedFontRef = null;
    this.uploadedGlyphCount = 0;
  }
}
const DEFAULT_KEYBOARD_WIDTH = 1;
const DEFAULT_KEYBOARD_HEIGHT = 0.4;
const DEFAULT_KEYBOARD_MARGIN = 3e-3;
const DEFAULT_KEYBOARD_PADDING = 0.01;
const DEFAULT_KEYBOARD_ICON_SCALE = 0.65;
const DEFAULT_KEYBOARD_LANGUAGE = "eng";
const DEFAULT_KEY_FALLBACK_CHAR = "undif";
const KEY_OBJECT_TYPE = "Key";
const SINGLE_CHARSET_COUNT = 1;
const DUAL_CHARSET_COUNT = 2;
const KeyboardIconName = {
  BACKSPACE: "backspace",
  ENTER: "enter",
  SHIFT: "shift"
};
const DE_KEYMAP = [
  [
    [
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "q",
            upperCase: "Q"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "w",
            upperCase: "W"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "e",
            upperCase: "E"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "r",
            upperCase: "R"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "t",
            upperCase: "T"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "z",
            upperCase: "Z"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "u",
            upperCase: "U"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "i",
            upperCase: "I"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "o",
            upperCase: "O"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "p",
            upperCase: "P"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "ü",
            upperCase: "Ü"
          }
        ]
      }
    ],
    [
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "a",
            upperCase: "A"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "s",
            upperCase: "S"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "d",
            upperCase: "D"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "f",
            upperCase: "F"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "g",
            upperCase: "G"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "h",
            upperCase: "H"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "j",
            upperCase: "J"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "k",
            upperCase: "K"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "l",
            upperCase: "L"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "ö",
            upperCase: "Ö"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "ä",
            upperCase: "Ä"
          }
        ]
      }
    ],
    [
      {
        width: 0.18181818181818182,
        command: "shift",
        chars: [
          {
            icon: "shift"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "y",
            upperCase: "Y"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "x",
            upperCase: "X"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "c",
            upperCase: "C"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "v",
            upperCase: "V"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "b",
            upperCase: "B"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "n",
            upperCase: "N"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "m",
            upperCase: "M"
          }
        ]
      },
      {
        width: 0.18181818181818182,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ","
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ],
  [
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "1"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "2"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "3"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "4"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "5"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "6"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "7"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "8"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "9"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "0"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "@"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "#"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "|"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "_"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "&"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "-"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "+"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "("
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ")"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "/"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "="
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "*"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ":"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ";"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "!"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "?"
          }
        ]
      },
      {
        width: 0.2,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ","
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ]
];
const EL_KEYMAP = [
  [
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ";",
            upperCase: ":"
          },
          {
            lowerCase: "q",
            upperCase: "Q"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "ς",
            upperCase: "ς"
          },
          {
            lowerCase: "w",
            upperCase: "W"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "ε",
            upperCase: "Ε"
          },
          {
            lowerCase: "e",
            upperCase: "E"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "ρ",
            upperCase: "Ρ"
          },
          {
            lowerCase: "r",
            upperCase: "R"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "τ",
            upperCase: "Τ"
          },
          {
            lowerCase: "t",
            upperCase: "T"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "υ",
            upperCase: "Υ"
          },
          {
            lowerCase: "y",
            upperCase: "Y"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "θ",
            upperCase: "Θ"
          },
          {
            lowerCase: "u",
            upperCase: "U"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "ι",
            upperCase: "Ι"
          },
          {
            lowerCase: "i",
            upperCase: "I"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "ο",
            upperCase: "Ο"
          },
          {
            lowerCase: "o",
            upperCase: "O"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "π",
            upperCase: "Π"
          },
          {
            lowerCase: "p",
            upperCase: "P"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "α",
            upperCase: "Α"
          },
          {
            lowerCase: "a",
            upperCase: "A"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "σ",
            upperCase: "Σ"
          },
          {
            lowerCase: "s",
            upperCase: "S"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "δ",
            upperCase: "Δ"
          },
          {
            lowerCase: "d",
            upperCase: "D"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "φ",
            upperCase: "Φ"
          },
          {
            lowerCase: "f",
            upperCase: "F"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "γ",
            upperCase: "Γ"
          },
          {
            lowerCase: "g",
            upperCase: "G"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "η",
            upperCase: "Η"
          },
          {
            lowerCase: "h",
            upperCase: "H"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "ξ",
            upperCase: "Ξ"
          },
          {
            lowerCase: "j",
            upperCase: "J"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "κ",
            upperCase: "Κ"
          },
          {
            lowerCase: "k",
            upperCase: "K"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "λ",
            upperCase: "Λ"
          },
          {
            lowerCase: "l",
            upperCase: "L"
          }
        ]
      }
    ],
    [
      {
        width: 0.15,
        command: "shift",
        chars: [
          {
            icon: "shift"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "ζ",
            upperCase: "Ζ"
          },
          {
            lowerCase: "z",
            upperCase: "Z"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "χ",
            upperCase: "Χ"
          },
          {
            lowerCase: "x",
            upperCase: "X"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "ψ",
            upperCase: "Ψ"
          },
          {
            lowerCase: "c",
            upperCase: "C"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "ω",
            upperCase: "Ω"
          },
          {
            lowerCase: "v",
            upperCase: "V"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "β",
            upperCase: "Β"
          },
          {
            lowerCase: "b",
            upperCase: "B"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "ν",
            upperCase: "Ν"
          },
          {
            lowerCase: "n",
            upperCase: "N"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "μ",
            upperCase: "Μ"
          },
          {
            lowerCase: "m",
            upperCase: "M"
          }
        ]
      },
      {
        width: 0.15,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.15,
        command: "switch-set",
        chars: [
          {
            lowerCase: "eng"
          }
        ]
      },
      {
        width: 0.15,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "?"
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ],
  [
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "1"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "2"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "3"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "4"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "5"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "6"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "7"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "8"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "9"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "0"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "@"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "#"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "|"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "_"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "&"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "-"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "+"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "("
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ")"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "/"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "="
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "*"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ":"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ";"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "!"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "?"
          }
        ]
      },
      {
        width: 0.2,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ","
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ]
];
const ENG_KEYMAP = [
  [
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "q",
            upperCase: "Q"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "w",
            upperCase: "W"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "e",
            upperCase: "E"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "r",
            upperCase: "R"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "t",
            upperCase: "T"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "y",
            upperCase: "Y"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "u",
            upperCase: "U"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "i",
            upperCase: "I"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "o",
            upperCase: "O"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "p",
            upperCase: "P"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "a",
            upperCase: "A"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "s",
            upperCase: "S"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "d",
            upperCase: "D"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "f",
            upperCase: "F"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "g",
            upperCase: "G"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "h",
            upperCase: "H"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "j",
            upperCase: "J"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "k",
            upperCase: "K"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "l",
            upperCase: "L"
          }
        ]
      }
    ],
    [
      {
        width: 0.15,
        command: "shift",
        chars: [
          {
            icon: "shift"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "z",
            upperCase: "Z"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "x",
            upperCase: "X"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "c",
            upperCase: "C"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "v",
            upperCase: "V"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "b",
            upperCase: "B"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "n",
            upperCase: "N"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "m",
            upperCase: "M"
          }
        ]
      },
      {
        width: 0.15,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ","
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ],
  [
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "1"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "2"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "3"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "4"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "5"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "6"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "7"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "8"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "9"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "0"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "@"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "#"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "|"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "_"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "&"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "-"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "+"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "("
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ")"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "/"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "="
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "*"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ":"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ";"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "!"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "?"
          }
        ]
      },
      {
        width: 0.2,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ","
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ]
];
const ES_KEYMAP = [
  [
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "q",
            upperCase: "Q"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "w",
            upperCase: "W"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "e",
            upperCase: "E"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "r",
            upperCase: "R"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "t",
            upperCase: "T"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "y",
            upperCase: "Y"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "u",
            upperCase: "U"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "i",
            upperCase: "I"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "o",
            upperCase: "O"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "p",
            upperCase: "P"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "a",
            upperCase: "A"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "s",
            upperCase: "S"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "d",
            upperCase: "D"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "f",
            upperCase: "F"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "g",
            upperCase: "G"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "h",
            upperCase: "H"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "j",
            upperCase: "J"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "k",
            upperCase: "K"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "l",
            upperCase: "L"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "ñ",
            upperCase: "Ñ"
          }
        ]
      }
    ],
    [
      {
        width: 0.15,
        command: "shift",
        chars: [
          {
            icon: "shift"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "z",
            upperCase: "Z"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "x",
            upperCase: "X"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "c",
            upperCase: "C"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "v",
            upperCase: "V"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "b",
            upperCase: "B"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "n",
            upperCase: "N"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "m",
            upperCase: "M"
          }
        ]
      },
      {
        width: 0.15,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ","
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ],
  [
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "1"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "2"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "3"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "4"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "5"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "6"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "7"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "8"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "9"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "0"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "@"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "#"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "|"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "_"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "&"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "-"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "+"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "("
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ")"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "/"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "="
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "*"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ":"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ";"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "!"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "?"
          }
        ]
      },
      {
        width: 0.2,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ","
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ]
];
const FR_KEYMAP = [
  [
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "a",
            upperCase: "A"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "z",
            upperCase: "Z"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "e",
            upperCase: "E"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "r",
            upperCase: "R"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "t",
            upperCase: "T"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "y",
            upperCase: "Y"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "u",
            upperCase: "U"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "i",
            upperCase: "I"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "o",
            upperCase: "O"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "p",
            upperCase: "P"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "q",
            upperCase: "Q"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "s",
            upperCase: "S"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "d",
            upperCase: "D"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "f",
            upperCase: "F"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "g",
            upperCase: "G"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "h",
            upperCase: "H"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "j",
            upperCase: "J"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "k",
            upperCase: "K"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "l",
            upperCase: "L"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "m",
            upperCase: "M"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "shift",
        chars: [
          {
            icon: "shift"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "w",
            upperCase: "W"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "x",
            upperCase: "X"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "c",
            upperCase: "C"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "v",
            upperCase: "V"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "b",
            upperCase: "B"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "n",
            upperCase: "N"
          }
        ]
      },
      {
        width: 0.2,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ","
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ],
  [
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "1"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "2"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "3"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "4"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "5"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "6"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "7"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "8"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "9"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "0"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "@"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "#"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "|"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "_"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "&"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "-"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "+"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "("
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ")"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "/"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "="
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "*"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ":"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ";"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "!"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "?"
          }
        ]
      },
      {
        width: 0.2,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ","
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ]
];
const NORD_KEYMAP = [
  [
    [
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "q",
            upperCase: "Q"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "w",
            upperCase: "W"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "e",
            upperCase: "E"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "r",
            upperCase: "R"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "t",
            upperCase: "T"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "y",
            upperCase: "Y"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "u",
            upperCase: "U"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "i",
            upperCase: "I"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "o",
            upperCase: "O"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "p",
            upperCase: "P"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "å",
            upperCase: "Å"
          }
        ]
      }
    ],
    [
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "a",
            upperCase: "A"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "s",
            upperCase: "S"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "d",
            upperCase: "D"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "f",
            upperCase: "F"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "g",
            upperCase: "G"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "h",
            upperCase: "H"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "j",
            upperCase: "J"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "k",
            upperCase: "K"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "l",
            upperCase: "L"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "æ",
            upperCase: "Æ"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "ø",
            upperCase: "Ø"
          }
        ]
      }
    ],
    [
      {
        width: 0.18181818181818182,
        command: "shift",
        chars: [
          {
            icon: "shift"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "z",
            upperCase: "Z"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "x",
            upperCase: "X"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "c",
            upperCase: "C"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "v",
            upperCase: "V"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "b",
            upperCase: "B"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "n",
            upperCase: "N"
          }
        ]
      },
      {
        width: 0.09090909090909091,
        chars: [
          {
            lowerCase: "m",
            upperCase: "M"
          }
        ]
      },
      {
        width: 0.18181818181818182,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ","
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ],
  [
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "1"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "2"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "3"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "4"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "5"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "6"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "7"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "8"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "9"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "0"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "@"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "#"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "|"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "_"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "&"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "-"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "+"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "("
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ")"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "/"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "="
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "*"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ":"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ";"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "!"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "?"
          }
        ]
      },
      {
        width: 0.2,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.2,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ","
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ]
];
const RU_KEYMAP = [
  [
    [
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "й",
            upperCase: "Й"
          },
          {
            lowerCase: "q",
            upperCase: "Q"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "ц",
            upperCase: "Ц"
          },
          {
            lowerCase: "w",
            upperCase: "W"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "у",
            upperCase: "У"
          },
          {
            lowerCase: "e",
            upperCase: "E"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "к",
            upperCase: "К"
          },
          {
            lowerCase: "r",
            upperCase: "R"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "е",
            upperCase: "Е"
          },
          {
            lowerCase: "t",
            upperCase: "T"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "н",
            upperCase: "Н"
          },
          {
            lowerCase: "y",
            upperCase: "Y"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "г",
            upperCase: "Г"
          },
          {
            lowerCase: "u",
            upperCase: "U"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "ш",
            upperCase: "Ш"
          },
          {
            lowerCase: "i",
            upperCase: "I"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "щ",
            upperCase: "Щ"
          },
          {
            lowerCase: "o",
            upperCase: "O"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "з",
            upperCase: "З"
          },
          {
            lowerCase: "p",
            upperCase: "P"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "х",
            upperCase: "Х"
          },
          {
            lowerCase: "{",
            upperCase: "["
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "ъ",
            upperCase: "Ъ"
          },
          {
            lowerCase: "}",
            upperCase: "]"
          }
        ]
      }
    ],
    [
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "ф",
            upperCase: "Ф"
          },
          {
            lowerCase: "a",
            upperCase: "A"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "ы",
            upperCase: "Ы"
          },
          {
            lowerCase: "s",
            upperCase: "S"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "в",
            upperCase: "В"
          },
          {
            lowerCase: "d",
            upperCase: "D"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "а",
            upperCase: "А"
          },
          {
            lowerCase: "f",
            upperCase: "F"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "п",
            upperCase: "П"
          },
          {
            lowerCase: "g",
            upperCase: "G"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "р",
            upperCase: "Р"
          },
          {
            lowerCase: "h",
            upperCase: "H"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "о",
            upperCase: "О"
          },
          {
            lowerCase: "j",
            upperCase: "J"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "л",
            upperCase: "Л"
          },
          {
            lowerCase: "k",
            upperCase: "K"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "д",
            upperCase: "Д"
          },
          {
            lowerCase: "l",
            upperCase: "L"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "ж",
            upperCase: "Ж"
          },
          {
            lowerCase: ":",
            upperCase: ";"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "э",
            upperCase: "Э"
          },
          {
            lowerCase: "'",
            upperCase: "'"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "ё",
            upperCase: "Ё"
          },
          {
            lowerCase: "|",
            upperCase: "\\"
          }
        ]
      }
    ],
    [
      {
        width: 0.125,
        command: "shift",
        chars: [
          {
            icon: "shift"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "я",
            upperCase: "Я"
          },
          {
            lowerCase: "z",
            upperCase: "Z"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "ч",
            upperCase: "Ч"
          },
          {
            lowerCase: "x",
            upperCase: "X"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "с",
            upperCase: "С"
          },
          {
            lowerCase: "c",
            upperCase: "C"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "м",
            upperCase: "М"
          },
          {
            lowerCase: "v",
            upperCase: "V"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "и",
            upperCase: "И"
          },
          {
            lowerCase: "b",
            upperCase: "B"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "т",
            upperCase: "Т"
          },
          {
            lowerCase: "n",
            upperCase: "N"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "ь",
            upperCase: "Ь"
          },
          {
            lowerCase: "m",
            upperCase: "M"
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "б",
            upperCase: "Б"
          },
          {
            lowerCase: ",",
            upperCase: ""
          }
        ]
      },
      {
        width: 0.08333333333333333,
        chars: [
          {
            lowerCase: "ю",
            upperCase: "Ю"
          },
          {
            lowerCase: ".",
            upperCase: ""
          }
        ]
      },
      {
        width: 0.125,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.15,
        command: "switch-set",
        chars: [
          {
            lowerCase: "eng"
          }
        ]
      },
      {
        width: 0.15,
        command: "switch",
        chars: [
          {
            lowerCase: ".?12"
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "?"
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ],
  [
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "1"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "2"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "3"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "4"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "5"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "6"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "7"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "8"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "9"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "0"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "@"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "#"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "|"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "_"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "&"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "-"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "+"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "("
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ")"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "/"
          }
        ]
      }
    ],
    [
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "="
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "*"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "'"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ":"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: ";"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "!"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "?"
          }
        ]
      },
      {
        width: 0.2,
        command: "backspace",
        chars: [
          {
            icon: "backspace"
          }
        ]
      }
    ],
    [
      {
        width: 0.3,
        command: "switch",
        chars: [
          {
            lowerCase: "АБВ"
          }
        ]
      },
      {
        width: 0.4,
        command: "space",
        chars: [
          {
            icon: "space"
          }
        ]
      },
      {
        width: 0.1,
        chars: [
          {
            lowerCase: "."
          }
        ]
      },
      {
        width: 0.2,
        command: "enter",
        chars: [
          {
            icon: "enter"
          }
        ]
      }
    ]
  ]
];
class KeymapRegistry {
  constructor() {
    __publicField(this, "entries", /* @__PURE__ */ new Map());
    this.register({ language: "eng", layout: ENG_KEYMAP });
    this.register({ language: "fr", layout: FR_KEYMAP });
    this.register({ language: "de", layout: DE_KEYMAP });
    this.register({ language: "es", layout: ES_KEYMAP });
    this.register({ language: "nord", layout: NORD_KEYMAP });
    this.register({
      language: "ru",
      layout: RU_KEYMAP,
      charsetCount: DUAL_CHARSET_COUNT
    });
    this.register({
      language: "el",
      layout: EL_KEYMAP,
      charsetCount: DUAL_CHARSET_COUNT
    });
  }
  register(params) {
    const { language, layout, charsetCount = SINGLE_CHARSET_COUNT } = params;
    const normalized = language.toLowerCase();
    this.entries.set(normalized, { layout, charsetCount });
  }
  resolve(language) {
    const fallback = this.entries.get(DEFAULT_KEYBOARD_LANGUAGE);
    if (!language) {
      return fallback;
    }
    const normalized = language.toLowerCase();
    const exact = this.entries.get(normalized);
    if (exact) {
      return exact;
    }
    const baseLang = normalized.split("-")[0];
    return this.entries.get(baseLang) ?? fallback;
  }
  has(language) {
    return this.entries.has(language.toLowerCase());
  }
}
let defaultKeymapRegistry = null;
function getDefaultKeymapRegistry() {
  if (!defaultKeymapRegistry) {
    defaultKeymapRegistry = new KeymapRegistry();
  }
  return defaultKeymapRegistry;
}
const textureLoader = new TextureLoader();
class Keyboard extends UINode {
  constructor(options = {}, registry = getDefaultKeymapRegistry()) {
    const config = {
      width: options.width ?? DEFAULT_KEYBOARD_WIDTH,
      height: options.height ?? DEFAULT_KEYBOARD_HEIGHT,
      margin: typeof options.margin === "number" ? options.margin : DEFAULT_KEYBOARD_MARGIN,
      padding: typeof options.padding === "number" ? options.padding : DEFAULT_KEYBOARD_PADDING,
      options
    };
    super(options);
    __publicField(this, "isBoxComponent", true);
    __publicField(this, "currentPanel", 0);
    __publicField(this, "isLowerCase", true);
    __publicField(this, "charsetCount");
    __publicField(this, "keys", []);
    __publicField(this, "panels", []);
    const browserLang = typeof navigator !== "undefined" ? navigator.language : void 0;
    const keymapEntry = registry.resolve(options.language ?? browserLang);
    this.charsetCount = keymapEntry.charsetCount;
    this.panels = keymapEntry.layout.map(
      (panel) => this.buildPanel(panel, config)
    );
    if (this.panels.length > 0) {
      this.add(this.panels[0]);
    }
    this.set({
      ...options,
      width: config.width,
      height: config.height,
      margin: config.margin,
      padding: config.padding
    });
  }
  setNextPanel() {
    for (const panel of this.panels) {
      this.remove(panel);
    }
    this.currentPanel = (this.currentPanel + 1) % this.panels.length;
    this.add(this.panels[this.currentPanel]);
    this.requestUpdate(DirtyFlag.All);
  }
  setNextCharset() {
    const activePanel = this.panels[this.currentPanel];
    activePanel.charset = (activePanel.charset + 1) % this.charsetCount;
    for (const key of this.keys) {
      const isInCurrentPanel = activePanel.getObjectById(key.id);
      if (!isInCurrentPanel) {
        continue;
      }
      this.refreshKeyLabel(key);
    }
  }
  toggleCase() {
    this.isLowerCase = !this.isLowerCase;
    for (const key of this.keys) {
      this.refreshKeyLabel(key);
    }
  }
  parseParams() {
  }
  measureLayout() {
    this.measuredWidth = this.styles.getLocal("width") ?? 0;
    this.measuredHeight = this.styles.getLocal("height") ?? 0;
    this.layoutWidth = this.measuredWidth;
    this.layoutHeight = this.measuredHeight;
    this.hasLayoutSize = true;
  }
  updateLayout() {
    if (this.autoLayout) {
      this.applyPositionFromParent();
    }
    if (this.parentUI) {
      this.position.z = this.getOffset();
    }
  }
  updateInner() {
    if (this.parentUI) {
      this.position.z = this.getOffset();
    }
  }
  buildPanel(panel, config) {
    const lineHeight = config.height / panel.length - config.margin * 2;
    const panelBlock = new Block({
      context: this.context,
      width: config.width + config.padding * 2,
      height: config.height + config.padding * 2,
      offset: 0,
      padding: config.padding,
      fontFamily: config.options.fontFamily,
      fontTexture: config.options.fontTexture,
      backgroundColor: config.options.backgroundColor,
      backgroundOpacity: config.options.backgroundOpacity
    });
    panelBlock.charset = 0;
    const rowBlocks = panel.map(
      (row) => this.buildRow({ row, lineHeight, panelBlock, config })
    );
    panelBlock.add(...rowBlocks);
    return panelBlock;
  }
  buildRow(params) {
    const { row, lineHeight, panelBlock, config } = params;
    const lineBlock = new Block({
      context: this.context,
      width: config.width,
      height: lineHeight,
      margin: config.margin,
      offset: 0.01,
      contentDirection: ContentDirection.ROW,
      justifyContent: JustifyContent.CENTER
    });
    lineBlock.frame.visible = false;
    const rowKeys = row.map(
      (keyItem) => this.buildKey({ keyItem, lineHeight, panelBlock, config })
    );
    lineBlock.add(...rowKeys);
    return lineBlock;
  }
  buildKey(params) {
    const { keyItem, lineHeight, panelBlock, config } = params;
    const keyWidth = config.width * keyItem.width - config.margin * 2;
    const key = new Block({
      context: this.context,
      width: keyWidth,
      height: lineHeight,
      margin: config.margin,
      justifyContent: JustifyContent.CENTER,
      offset: 0
    });
    const charVariant = keyItem.chars[panelBlock.charset] ?? keyItem.chars[0];
    const char = charVariant.lowerCase ?? charVariant.icon ?? DEFAULT_KEY_FALLBACK_CHAR;
    const iconUrl = this.resolveIconUrl(char, config.options);
    if (iconUrl) {
      textureLoader.load(iconUrl, (texture) => {
        key.add(
          new InlineBlock({
            context: this.context,
            width: keyWidth * DEFAULT_KEYBOARD_ICON_SCALE,
            height: lineHeight * DEFAULT_KEYBOARD_ICON_SCALE,
            backgroundSize: BackgroundSize.CONTAIN,
            backgroundTexture: texture
          })
        );
      });
    } else {
      key.add(
        new Text({
          context: this.context,
          content: char,
          offset: 0
        })
      );
    }
    key.type = KEY_OBJECT_TYPE;
    key.info = { ...keyItem, input: char };
    key.panel = panelBlock;
    this.keys.push(key);
    return key;
  }
  resolveIconUrl(char, options) {
    if (char === KeyboardIconName.BACKSPACE) {
      return options.backspaceTexture;
    }
    if (char === KeyboardIconName.ENTER) {
      return options.enterTexture;
    }
    if (char === KeyboardIconName.SHIFT) {
      return options.shiftTexture;
    }
    return void 0;
  }
  refreshKeyLabel(key) {
    const charVariant = key.info.chars[key.panel.charset] ?? key.info.chars[0];
    const newContent = this.isLowerCase || !charVariant.upperCase ? charVariant.lowerCase ?? "" : charVariant.upperCase;
    if (key.childrenTexts.length === 0) {
      return;
    }
    const textComponent = key.childrenTexts[0];
    key.info.input = newContent;
    textComponent.set({ content: newContent });
    textComponent.requestUpdate(DirtyFlag.All);
  }
}
export {
  StateController as $,
  AlignSelf as A,
  Text as B,
  ContentDirection as C,
  DEFAULT_KEYBOARD_HEIGHT as D,
  EL_KEYMAP as E,
  FR_KEYMAP as F,
  GridAutoFlow as G,
  Block as H,
  InlineBlock as I,
  JustifySelf as J,
  KEY_OBJECT_TYPE as K,
  BackgroundSize as L,
  MSDFTextRenderer as M,
  NORD_KEYMAP as N,
  BestFit as O,
  ClippingController as P,
  FontKerning as Q,
  RU_KEYMAP as R,
  SINGLE_CHARSET_COUNT as S,
  TextRendererRegistry as T,
  UIContext as U,
  VerticalAlign as V,
  Whitespace as W,
  FontRegistry as X,
  Frame as Y,
  MaterialController as Z,
  PROPERTY_REGISTRY as _,
  DEFAULT_KEYBOARD_ICON_SCALE as a,
  StyleStore as a0,
  TextType as a1,
  UINode as a2,
  UpdateScheduler as a3,
  createFontAsset as a4,
  disposeSharedFrameGeometry as a5,
  getSharedFrameGeometry as a6,
  isSharedGeometry as a7,
  resolveSpacing as a8,
  DEFAULT_KEYBOARD_LANGUAGE as b,
  DEFAULT_KEYBOARD_MARGIN as c,
  DEFAULT_KEYBOARD_PADDING as d,
  DEFAULT_KEYBOARD_WIDTH as e,
  DEFAULT_KEY_FALLBACK_CHAR as f,
  DE_KEYMAP as g,
  DUAL_CHARSET_COUNT as h,
  ENG_KEYMAP as i,
  ES_KEYMAP as j,
  Keyboard as k,
  KeyboardIconName as l,
  KeymapRegistry as m,
  getDefaultKeymapRegistry as n,
  getDefaultUIContext as o,
  createUIContext as p,
  TransitionController as q,
  Easings as r,
  DirtyFlag as s,
  FlexWrap as t,
  Display as u,
  AlignItems as v,
  AlignContent as w,
  JustifyItems as x,
  JustifyContent as y,
  TextAlign as z
};
//# sourceMappingURL=keyboard-DsqUnKYt.js.map
