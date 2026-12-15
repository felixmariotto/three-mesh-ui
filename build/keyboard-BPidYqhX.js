var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { Mesh, PlaneGeometry, CanvasTexture, DataTexture, RGBAFormat, Color, Vector2, ShaderMaterial, NoColorSpace, FileLoader, TextureLoader, LinearFilter, BufferGeometry, Box3, Sphere, BufferAttribute, Vector3, Plane, Object3D } from "three";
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
const BEST_FIT_HEIGHT_TOLERANCE = 0.075;
const BEST_FIT_MAX_ITERATIONS = 10;
const BEST_FIT_EPSILON = 5e-10;
const BEST_FIT_INITIAL_MULTIPLIER = 1;
const BEST_FIT_MAX_INITIAL_MULTIPLIER = 2;
const BEST_FIT_MIN_SHRINK_MULTIPLIER = 0;
function resolveSpacing(value) {
  if (typeof value === "number") {
    return {
      top: value,
      right: value,
      bottom: value,
      left: value
    };
  }
  if (value.length === 2) {
    return {
      top: value[0],
      right: value[1],
      bottom: value[0],
      left: value[1]
    };
  }
  return {
    top: value[0],
    right: value[1],
    bottom: value[2],
    left: value[3]
  };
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
function createZeroMargins(count) {
  return new Array(count).fill(0);
}
const JUSTIFY_MARGIN_STRATEGIES = {
  [JustifyContent.START]: ({ count }) => createZeroMargins(count),
  [JustifyContent.CENTER]: ({ count }) => createZeroMargins(count),
  [JustifyContent.END]: ({ count }) => createZeroMargins(count),
  [JustifyContent.SPACE_BETWEEN]: ({ count, remainingSpace, reverse }) => {
    const margins = createZeroMargins(count);
    if (remainingSpace > 0 && count > 1) {
      const step = remainingSpace / (count - 1) * reverse;
      for (let i = 1; i < count; i++) {
        margins[i] = step * i;
      }
    }
    return margins;
  },
  [JustifyContent.SPACE_EVENLY]: ({ count, remainingSpace, reverse }) => {
    const margins = createZeroMargins(count);
    if (remainingSpace > 0 && count > 1) {
      const step = remainingSpace / (count + 1) * reverse;
      for (let i = 0; i < count; i++) {
        margins[i] = step * (i + 1);
      }
    }
    return margins;
  },
  [JustifyContent.SPACE_AROUND]: ({ count, remainingSpace, reverse }) => {
    const margins = createZeroMargins(count);
    if (remainingSpace > 0 && count > 1) {
      const step = remainingSpace / count * reverse;
      const start = step / 2;
      margins[0] = start;
      for (let i = 1; i < count; i++) {
        margins[i] = start + step * i;
      }
    }
    return margins;
  }
};
const ALIGN_STRATEGIES = {
  [AlignItems.CENTER]: ({
    pad,
    childMargin,
    isRow
  }) => {
    if (isRow) {
      return (pad.bottom - pad.top + childMargin.bottom - childMargin.top) / 2;
    }
    return (pad.left - pad.right + childMargin.left - childMargin.right) / 2;
  },
  [AlignItems.STRETCH]: ({
    pad,
    childMargin,
    isRow
  }) => {
    if (isRow) {
      return (pad.bottom - pad.top + childMargin.bottom - childMargin.top) / 2;
    }
    return (pad.left - pad.right + childMargin.left - childMargin.right) / 2;
  },
  [AlignItems.START]: ({
    containerWidth,
    containerHeight,
    pad,
    childCrossSize,
    childMargin,
    isRow
  }) => {
    if (isRow) {
      const topEdge = containerHeight / 2 - pad.top;
      return topEdge - childCrossSize / 2 - childMargin.top;
    }
    const leftEdge = -containerWidth / 2 + pad.left;
    return leftEdge + childCrossSize / 2 + childMargin.left;
  },
  [AlignItems.END]: ({
    containerWidth,
    containerHeight,
    pad,
    childCrossSize,
    childMargin,
    isRow
  }) => {
    if (isRow) {
      const bottomEdge = -containerHeight / 2 + pad.bottom;
      return bottomEdge + childCrossSize / 2 + childMargin.bottom;
    }
    const rightEdge = containerWidth / 2 - pad.right;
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
function getPrimaryMargins(params) {
  const { margin, config } = params;
  if (config.isRow) {
    return config.reverse === 1 ? { start: margin.left, end: margin.right } : { start: margin.right, end: margin.left };
  }
  return config.reverse === -1 ? { start: margin.top, end: margin.bottom } : { start: margin.bottom, end: margin.top };
}
function computeGapTotal(count, gap) {
  return count > 1 ? gap * (count - 1) : 0;
}
function sumChildrenSide(children, side) {
  let total = 0;
  for (const child of children) {
    const margin = resolveSpacing(child.margin);
    if (side === "width") {
      total += child.width + margin.left + margin.right;
    } else {
      total += child.height + margin.top + margin.bottom;
    }
  }
  return total;
}
function getHighestChildSide(children, side) {
  let max = 0;
  for (const child of children) {
    const margin = resolveSpacing(child.margin);
    const candidate = side === "width" ? child.width + margin.left + margin.right : child.height + margin.top + margin.bottom;
    if (candidate > max) {
      max = candidate;
    }
  }
  return max;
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
    children
  } = params;
  const positions = /* @__PURE__ */ new Map();
  if (children.length === 0) {
    return positions;
  }
  const config = DIRECTION_CONFIGS[contentDirection] ?? DIRECTION_CONFIGS[ContentDirection.COLUMN];
  const pad = resolveSpacing(padding);
  const innerWidth = containerWidth - pad.left - pad.right;
  const innerHeight = containerHeight - pad.top - pad.bottom;
  const innerPrimary = config.isRow ? innerWidth : innerHeight;
  const resolvedMargins = children.map((child) => resolveSpacing(child.margin));
  let cursor = getPrimaryStartPos({
    containerWidth,
    containerHeight,
    pad,
    config
  });
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    const childPrimary = config.isRow ? child.width : child.height;
    const primaryMargin = getPrimaryMargins({
      margin: resolvedMargins[i],
      config
    });
    if (i > 0 && gap !== 0) {
      cursor += gap * config.reverse;
    }
    cursor += primaryMargin.start * config.reverse;
    const pos = { x: 0, y: 0 };
    pos[config.primaryAxis] = cursor + childPrimary / 2 * config.reverse;
    positions.set(child.id, pos);
    cursor += config.reverse * (childPrimary + primaryMargin.end);
  }
  const primarySide = config.isRow ? "width" : "height";
  const usedSpace = sumChildrenSide(children, primarySide) + computeGapTotal(children.length, gap);
  const remainingSpace = innerPrimary - usedSpace;
  const shiftStrategy = JUSTIFY_SHIFT_STRATEGIES[justifyContent] ?? JUSTIFY_SHIFT_STRATEGIES[JustifyContent.START];
  const marginStrategy = JUSTIFY_MARGIN_STRATEGIES[justifyContent] ?? JUSTIFY_MARGIN_STRATEGIES[JustifyContent.START];
  const justificationShift = shiftStrategy(remainingSpace) * config.reverse;
  const justificationMargins = marginStrategy({
    count: children.length,
    remainingSpace,
    reverse: config.reverse
  });
  const alignStrategy = ALIGN_STRATEGIES[alignItems] ?? ALIGN_STRATEGIES[AlignItems.CENTER];
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    const pos = positions.get(child.id);
    const childCrossSize = config.isRow ? child.height : child.width;
    pos[config.primaryAxis] += justificationShift + justificationMargins[i];
    pos[config.secondaryAxis] = alignStrategy({
      containerWidth,
      containerHeight,
      pad,
      childCrossSize,
      childMargin: resolvedMargins[i],
      isRow: config.isRow
    });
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
      return;
    }
    const line = lines[i];
    const remainingSpace = innerWidth - line.width;
    if (remainingSpace <= 0) {
      return;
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
    const inverter = isRightJustify ? -1 : 1;
    if (isRightJustify) {
      line.reverse();
    }
    let incrementalOffsetX = 0;
    for (let j = 1; j < line.length; j++) {
      const char = line[j];
      char.offsetX += incrementalOffsetX * inverter;
      if (char.glyph === " ") {
        incrementalOffsetX += additionalSpace;
      }
    }
    if (isRightJustify) {
      line.reverse();
    }
  }
}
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
  const { inlines, currentIndex, letterSpacing, innerWidth } = params;
  let distance = 0;
  for (let i = currentIndex; i < inlines.length; i++) {
    const inline = inlines[i];
    const xadvance = inline.xadvance ?? inline.width;
    const kerning = inline.kerning ?? 0;
    if (inline.lineBreak) {
      return distance;
    }
    distance += xadvance + kerning + letterSpacing;
    if (distance > innerWidth) {
      return distance;
    }
  }
  return distance;
}
function shouldFriendlyBreak(params) {
  const { prevInline, lastInlineOffset, nextBreak, breakOn, innerWidth } = params;
  if (!prevInline || !prevInline.glyph) {
    return false;
  }
  const isBreakChar = breakOn.includes(prevInline.glyph);
  return isBreakChar && lastInlineOffset + nextBreak > innerWidth;
}
function shouldBreak(params) {
  const {
    inlines,
    index,
    lastInlineOffset,
    whiteSpace,
    letterSpacing,
    breakOn,
    innerWidth
  } = params;
  const inline = inlines[index];
  if (whiteSpace === Whitespace.PRE) {
    return inline.lineBreak === LineBreakKind.MANDATORY;
  }
  if (whiteSpace === Whitespace.NOWRAP) {
    return false;
  }
  if (inline.lineBreak === LineBreakKind.MANDATORY) {
    return true;
  }
  const kerning = inline.kerning ?? 0;
  const xoffset = inline.xoffset ?? 0;
  const xadvance = inline.xadvance ?? inline.width;
  if (lastInlineOffset + xadvance + xoffset + kerning > innerWidth) {
    return true;
  }
  const nextBreak = distanceToNextBreak({
    inlines,
    currentIndex: index,
    letterSpacing,
    innerWidth
  });
  return shouldFriendlyBreak({
    prevInline: inlines[index - 1],
    lastInlineOffset,
    nextBreak,
    breakOn,
    innerWidth
  });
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
function computeLineWidth(line) {
  const firstInline = line[0];
  const lastInline = line[line.length - 1];
  return lastInline.offsetX + lastInline.width + firstInline.offsetX;
}
function computeInlineLines(params) {
  const { innerWidth, interLine, whiteSpace, children } = params;
  const lines = createLinesResult(interLine);
  let lastInlineOffset = 0;
  for (const child of children) {
    if (!child.inlines) {
      continue;
    }
    const letterSpacing = child.isText ? child.letterSpacing * child.fontSize : 0;
    for (let i = 0; i < child.inlines.length; i++) {
      const inline = child.inlines[i];
      const kerning = inline.kerning ?? 0;
      const xoffset = inline.xoffset ?? 0;
      const xadvance = inline.xadvance ?? inline.width;
      const mustBreak = shouldBreak({
        inlines: child.inlines,
        index: i,
        lastInlineOffset,
        whiteSpace: child.whiteSpace,
        letterSpacing,
        breakOn: child.breakOn,
        innerWidth
      });
      if (mustBreak) {
        const nextLine = createEmptyLine();
        nextLine.push(inline);
        lines.push(nextLine);
        inline.offsetX = xoffset;
        lastInlineOffset = inline.width === 0 ? 0 : xadvance + letterSpacing;
      } else {
        lines[lines.length - 1].push(inline);
        inline.offsetX = lastInlineOffset + xoffset + kerning;
        lastInlineOffset = lastInlineOffset + xadvance + kerning + letterSpacing;
      }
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
    innerHeight,
    initialMultiplier,
    measureHeight,
    resetToBaseSize
  } = params;
  if (mode === BestFit.NONE) {
    return;
  }
  const canGrow = mode === BestFit.GROW || mode === BestFit.AUTO;
  const canShrink = mode === BestFit.SHRINK || mode === BestFit.AUTO;
  let minMultiplier = canShrink ? BEST_FIT_MIN_SHRINK_MULTIPLIER : BEST_FIT_INITIAL_MULTIPLIER;
  let maxMultiplier = canGrow ? BEST_FIT_MAX_INITIAL_MULTIPLIER : BEST_FIT_INITIAL_MULTIPLIER;
  let multiplier = initialMultiplier;
  let iterations = 1;
  do {
    const textHeight = measureHeight(multiplier);
    if (textHeight > innerHeight) {
      if (!canShrink && multiplier <= minMultiplier) {
        resetToBaseSize();
        break;
      }
      maxMultiplier = multiplier;
      multiplier -= (maxMultiplier - minMultiplier) / 2;
    } else {
      if (!canGrow && multiplier >= maxMultiplier) {
        resetToBaseSize();
        break;
      }
      if (Math.abs(innerHeight - textHeight) < BEST_FIT_HEIGHT_TOLERANCE) {
        break;
      }
      if (canGrow && Math.abs(multiplier - maxMultiplier) < BEST_FIT_EPSILON) {
        maxMultiplier *= 2;
      }
      minMultiplier = multiplier;
      multiplier += (maxMultiplier - minMultiplier) / 2;
    }
  } while (++iterations <= BEST_FIT_MAX_ITERATIONS);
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

varying vec2 vUv;

#include <clipping_planes_pars_fragment>

float getEdgeDist() {
 vec2 ndc = vec2( vUv.x * 2.0 - 1.0, vUv.y * 2.0 - 1.0 );
 vec2 planeSpaceCoord = vec2( u_size.x * 0.5 * ndc.x, u_size.y * 0.5 * ndc.y );
 vec2 corner = u_size * 0.5;
 vec2 offsetCorner = corner - abs( planeSpaceCoord );
 float innerRadDist = min( offsetCorner.x, offsetCorner.y ) * -1.0;

 if (vUv.x < 0.5 && vUv.y >= 0.5) {
    float roundedDist = length( max( abs( planeSpaceCoord ) - u_size * 0.5 + u_borderRadiusTopLeft, 0.0 ) ) - u_borderRadiusTopLeft;
    float s = step( innerRadDist * -1.0, u_borderRadiusTopLeft );
    return mix( innerRadDist, roundedDist, s );
 }

 if (vUv.x >= 0.5 && vUv.y >= 0.5) {
    float roundedDist = length( max( abs( planeSpaceCoord ) - u_size * 0.5 + u_borderRadiusTopRight, 0.0 ) ) - u_borderRadiusTopRight;
    float s = step( innerRadDist * -1.0, u_borderRadiusTopRight );
    return mix( innerRadDist, roundedDist, s );
 }

 if (vUv.x >= 0.5 && vUv.y < 0.5) {
    float roundedDist = length( max( abs( planeSpaceCoord ) - u_size * 0.5 + u_borderRadiusBottomRight, 0.0 ) ) - u_borderRadiusBottomRight;
    float s = step( innerRadDist * -1.0, u_borderRadiusBottomRight );
    return mix( innerRadDist, roundedDist, s );
 }

 if (vUv.x < 0.5 && vUv.y < 0.5) {
    float roundedDist = length( max( abs( planeSpaceCoord ) - u_size * 0.5 + u_borderRadiusBottomLeft, 0.0 ) ) - u_borderRadiusBottomLeft;
    float s = step( innerRadDist * -1.0, u_borderRadiusBottomLeft );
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
 vec3 blendedColor = texRgb * u_color;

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
      u_decodeTextureSRGB: { value: false }
    };
  }
  getBackgroundMaterial() {
    if (!this.backgroundMaterial) {
      this.backgroundMaterial = new ShaderMaterial({
        uniforms: this.backgroundUniforms,
        transparent: true,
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
  }
  setClippingPlanes(planes) {
    if (this.textMaterial) {
      this.textMaterial.clippingPlanes = planes;
    }
    if (this.backgroundMaterial) {
      this.backgroundMaterial.clippingPlanes = planes;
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
      onSet: savedState.onSet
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
    propagateLayoutToRoot: true
  },
  height: {
    defaultValue: () => void 0,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    parseOnInlineBlock: true,
    parseOnBlockBestFit: true,
    propagateLayoutToRoot: true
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
    propagateLayoutToRoot: true
  },
  gap: {
    defaultValue: () => DEFAULT_GAP,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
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
  contentDirection: {
    defaultValue: () => ContentDirection.COLUMN,
    inheritable: false,
    dirtyFlags: DirtyFlag.Layout,
    propagateLayoutToRoot: true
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
        fontFamilyChanged: false,
        fontTextureChanged: false,
        hasChanges: false
      };
    }
    let dirtyFlags = DirtyFlag.None;
    let propagateLayoutToRoot = false;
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
      if (currentValue === nextValue) {
        continue;
      }
      const descriptor = PROPERTY_REGISTRY[key];
      this.values.set(key, nextValue);
      hasChanges = true;
      dirtyFlags |= descriptor.dirtyFlags;
      if (descriptor.propagateLayoutToRoot) {
        propagateLayoutToRoot = true;
      }
      if (descriptor.parseOnText && nodeKind.isText) {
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
      fontFamilyChanged,
      fontTextureChanged,
      hasChanges
    };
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
  constructor() {
    __publicField(this, "fileLoader", new FileLoader());
    __publicField(this, "textureLoader", new TextureLoader());
    __publicField(this, "fonts", /* @__PURE__ */ new Map());
    __publicField(this, "textures", /* @__PURE__ */ new Map());
    __publicField(this, "requestedFonts", /* @__PURE__ */ new Set());
    __publicField(this, "requestedTextures", /* @__PURE__ */ new Set());
    __publicField(this, "records", /* @__PURE__ */ new Map());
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
    if (!this.requestedTextures.has(url)) {
      this.requestedTextures.add(url);
      this.textureLoader.load(url, (loadedTexture) => {
        const configured = configureFontTexture(loadedTexture);
        this.textures.set(url, configured);
        for (const record2 of this.records.values()) {
          if (record2.textureKey === url) {
            record2.component.onFontTextureLoaded(configured);
          }
        }
      });
    }
    const record = this.ensureRecord(subscriber);
    record.textureKey = url;
    const existingTexture = this.textures.get(url);
    if (existingTexture) {
      subscriber.onFontTextureLoaded(existingTexture);
    }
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
    if (!this.requestedFonts.has(url)) {
      this.requestedFonts.add(url);
      this.fileLoader.load(url, (response) => {
        const parsed = JSON.parse(String(response));
        const asset = createFontAsset({ name: url, json: parsed });
        this.fonts.set(url, asset);
        for (const record2 of this.records.values()) {
          if (record2.jsonKey === url) {
            record2.asset = asset;
            record2.component.onFontFamilyLoaded(asset);
          }
        }
      });
    }
    const record = this.ensureRecord(subscriber);
    record.jsonKey = url;
    const existing = this.fonts.get(url);
    if (existing) {
      record.asset = existing;
      subscriber.onFontFamilyLoaded(existing);
    }
  }
}
class UpdateScheduler {
  constructor() {
    __publicField(this, "components", /* @__PURE__ */ new Set());
    __publicField(this, "pendingFlags", /* @__PURE__ */ new Map());
  }
  register(node) {
    this.components.add(node);
  }
  unregister(node) {
    this.components.delete(node);
    this.pendingFlags.delete(node.id);
  }
  requestUpdate(params) {
    const { node, flags } = params;
    if (flags === DirtyFlag.None) {
      return;
    }
    node.traverse((child) => {
      const candidate = child;
      if (!candidate.isUI || typeof candidate.id !== "number") {
        return;
      }
      const existing = this.pendingFlags.get(candidate.id) ?? DirtyFlag.None;
      this.pendingFlags.set(candidate.id, existing | flags);
    });
  }
  update() {
    if (this.pendingFlags.size === 0) {
      return;
    }
    const roots = [];
    for (const component of this.components) {
      if (!component.parentUI) {
        roots.push(component);
      }
    }
    for (const root of roots) {
      this.traverseParsing(root);
    }
    for (const root of roots) {
      this.traverseUpdates(root);
    }
  }
  get registeredCount() {
    return this.components.size;
  }
  traverseParsing(node) {
    const flags = this.pendingFlags.get(node.id) ?? DirtyFlag.None;
    if ((flags & DirtyFlag.Parse) !== 0) {
      node.parseParams();
      this.pendingFlags.set(node.id, flags & ~DirtyFlag.Parse);
    }
    for (const child of node.childrenUIs) {
      this.traverseParsing(child);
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
    for (const child of node.childrenUIs) {
      this.traverseUpdates(child);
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
  update() {
    this.scheduler.update();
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
      return [];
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
    __publicField(this, "clipping");
    __publicField(this, "autoLayout", true);
    __publicField(this, "parentUI", null);
    __publicField(this, "childrenUIs", []);
    __publicField(this, "childrenBoxes", []);
    __publicField(this, "childrenTexts", []);
    __publicField(this, "childrenInlines", []);
    __publicField(this, "resolvedFontAsset", null);
    __publicField(this, "resolvedFontTexture", null);
    __publicField(this, "onHierarchyChanged", () => {
      this.rebuildParentUI();
    });
    this.context = (options == null ? void 0 : options.context) ?? getDefaultUIContext();
    this.styles = new StyleStore();
    this.stateController = new StateController();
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
  getPadding() {
    return this.styles.get("padding");
  }
  getResolvedPadding() {
    return resolveSpacing(this.styles.get("padding"));
  }
  getResolvedMargin() {
    return resolveSpacing(this.styles.get("margin"));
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
  getContentDirection() {
    return this.styles.get("contentDirection");
  }
  getBestFit() {
    return this.styles.get("bestFit");
  }
  getOffset() {
    return this.styles.get("offset");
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
    this.getHighestParent().requestUpdate(DirtyFlag.Layout);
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
    if (result.propagateLayoutToRoot) {
      this.getHighestParent().requestUpdate(DirtyFlag.Layout);
    }
  }
  setupState(definition) {
    this.stateController.setupState(definition);
  }
  setState(stateName) {
    const transition = this.stateController.transitionTo(stateName);
    if (!transition.changed) {
      return;
    }
    if (transition.onSet) {
      transition.onSet();
    }
    if (transition.attributes) {
      this.set(transition.attributes);
    }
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
    this.rebuildChildrenLists();
    this.requestUpdate(DirtyFlag.Layout);
    return result;
  }
  remove(...objects) {
    const result = super.remove(...objects);
    this.rebuildChildrenLists();
    this.requestUpdate(DirtyFlag.Layout);
    return result;
  }
  onAfterUpdate() {
  }
  dispose() {
    this.traverse((obj) => {
      var _a, _b;
      if (obj instanceof UINode) {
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
  }
}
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
    this.materials = new MaterialController(this.styles);
    this.frame = new Frame(this.materials.getBackgroundMaterial());
    this.frame.onBeforeRender = () => {
      this.materials.setClippingPlanes(this.getClippingPlanes());
    };
    this.add(this.frame);
    this.set(options);
  }
  getWidth() {
    const localWidth = this.styles.getLocal("width");
    if (localWidth !== void 0) {
      return localWidth;
    }
    const pad = this.getResolvedPadding();
    return this.getInnerWidth() + pad.left + pad.right;
  }
  getHeight() {
    const localHeight = this.styles.getLocal("height");
    if (localHeight !== void 0) {
      return localHeight;
    }
    const pad = this.getResolvedPadding();
    return this.getInnerHeight() + pad.top + pad.bottom;
  }
  getInnerWidth() {
    const direction = this.getContentDirection();
    const isRow = direction === ContentDirection.ROW || direction === ContentDirection.ROW_REVERSE;
    const localWidth = this.styles.getLocal("width");
    const boxChildren = this.toLayoutBoxInputs();
    if (isRow) {
      if (localWidth !== void 0) {
        const pad = this.getResolvedPadding();
        return localWidth - pad.left - pad.right;
      }
      return sumChildrenSide(boxChildren, "width") + computeGapTotal(boxChildren.length, this.getGap());
    }
    return getHighestChildSide(boxChildren, "width");
  }
  getInnerHeight() {
    const direction = this.getContentDirection();
    const isRow = direction === ContentDirection.ROW || direction === ContentDirection.ROW_REVERSE;
    const localHeight = this.styles.getLocal("height");
    const boxChildren = this.toLayoutBoxInputs();
    if (isRow) {
      return getHighestChildSide(boxChildren, "height");
    }
    if (localHeight !== void 0) {
      const pad = this.getResolvedPadding();
      return localHeight - pad.top - pad.bottom;
    }
    return sumChildrenSide(boxChildren, "height") + computeGapTotal(boxChildren.length, this.getGap());
  }
  parseParams() {
    const bestFit = this.getBestFit();
    const inlineChildren = this.childrenInlines;
    if (bestFit !== BestFit.NONE && this.childrenTexts.length > 0) {
      this.applyBestFit(bestFit, inlineChildren);
    } else {
      for (const child of this.childrenTexts) {
        child.fitFontSize = void 0;
      }
    }
  }
  updateLayout() {
    const width = this.getWidth();
    const height = this.getHeight();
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
    if (this.childrenInlines.length > 0) {
      this.computeInlinesPosition();
    }
    this.computeChildrenPosition();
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
    super.dispose();
    this.materials.dispose();
  }
  applyPositionFromParent() {
    if (this.parentUI instanceof Block) {
      const targetPos = this.parentUI.childrenPos.get(this.id);
      if (targetPos) {
        this.position.x = targetPos.x;
        this.position.y = targetPos.y;
      }
    }
  }
  computeChildrenPosition() {
    if (this.childrenBoxes.length === 0) {
      this.childrenPos.clear();
      return;
    }
    this.childrenPos = computeBlockChildrenLayout({
      containerWidth: this.getWidth(),
      containerHeight: this.getHeight(),
      padding: this.getPadding(),
      gap: this.getGap(),
      contentDirection: this.getContentDirection(),
      justifyContent: this.getJustifyContent(),
      alignItems: this.getAlignItems(),
      children: this.toLayoutBoxInputs()
    });
  }
  computeInlinesPosition() {
    const pad = this.getResolvedPadding();
    const innerWidth = this.getWidth() - pad.left - pad.right;
    const innerHeight = this.getHeight() - pad.top - pad.bottom;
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
  toLayoutBoxInputs() {
    return this.childrenBoxes.map((child) => ({
      id: child.id,
      width: child.getWidth(),
      height: child.getHeight(),
      margin: child.margin
    }));
  }
  toInlineChildSources() {
    const inlineChildren = this.childrenInlines;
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
  applyBestFit(mode, inlineChildren) {
    const firstText = inlineChildren.find((child) => child.isText);
    if (!firstText) {
      return;
    }
    const pad = this.getResolvedPadding();
    const innerWidth = this.getWidth() - pad.left - pad.right;
    const innerHeight = this.getHeight() - pad.top - pad.bottom;
    const initialMultiplier = firstText.fitFontSize ? firstText.fitFontSize / firstText.getFontSize() : 1;
    computeBestFit({
      mode,
      innerHeight,
      initialMultiplier,
      measureHeight: (multiplier) => {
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
        return Math.abs(lines.height);
      },
      resetToBaseSize: () => {
        for (const child of inlineChildren) {
          if (child.isInlineBlock) {
            continue;
          }
          child.fitFontSize = child.getFontSize();
        }
      }
    });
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
    this.inlines = [
      {
        width: localWidth ?? DEFAULT_INLINE_BLOCK_SIZE,
        height: localHeight ?? DEFAULT_INLINE_BLOCK_SIZE,
        anchor: 0,
        offsetX: 0,
        offsetY: 0,
        lineBreak: LineBreakKind.POSSIBLE
      }
    ];
  }
  updateLayout() {
    const width = this.getWidth();
    const height = this.getHeight();
    if (this.inlines && this.inlines.length > 0) {
      const box = this.inlines[0];
      this.position.set(
        box.width / 2 + box.offsetX,
        box.height / 2 + box.offsetY,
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
    this.materials = new MaterialController(this.styles);
    this.set(options);
  }
  parseParams() {
    this.calculateInlines(this.fitFontSize ?? this.getFontSize());
  }
  updateLayout() {
    const font = this.getFontAsset();
    const textType = this.getTextType();
    const renderer = this.context.textRenderers.get(textType);
    if (this.inlines && font && renderer) {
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
      renderer.updateMesh({
        mesh: this.textContent,
        inlines: [],
        font
      });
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
    const glyphInfos = chars.map((glyph) => {
      const dimensions = renderer.measureGlyph({ font, fontSize, glyph });
      let lineBreak = null;
      if (whiteSpace !== Whitespace.NOWRAP) {
        if (breakChars.includes(glyph) || glyph.match(/\s/g)) {
          lineBreak = LineBreakKind.POSSIBLE;
        }
      }
      if (glyph.match(/\n/g)) {
        lineBreak = newlineBreakability(whiteSpace);
      }
      return {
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
    });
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
  disposeTextMesh() {
    if (!this.textContent) {
      return;
    }
    this.remove(this.textContent);
    this.textContent.geometry.dispose();
    this.textContent = null;
    this.activeTextType = null;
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
  updateLayout() {
  }
  updateInner() {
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
  AlignItems as A,
  Block as B,
  ContentDirection as C,
  DEFAULT_KEYBOARD_HEIGHT as D,
  EL_KEYMAP as E,
  FR_KEYMAP as F,
  StateController as G,
  StyleStore as H,
  InlineBlock as I,
  JustifyContent as J,
  KEY_OBJECT_TYPE as K,
  TextType as L,
  MSDFTextRenderer as M,
  NORD_KEYMAP as N,
  UINode as O,
  PROPERTY_REGISTRY as P,
  UpdateScheduler as Q,
  RU_KEYMAP as R,
  SINGLE_CHARSET_COUNT as S,
  TextRendererRegistry as T,
  UIContext as U,
  createFontAsset as V,
  Whitespace as W,
  disposeSharedFrameGeometry as X,
  getSharedFrameGeometry as Y,
  isSharedGeometry as Z,
  resolveSpacing as _,
  DEFAULT_KEYBOARD_ICON_SCALE as a,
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
  DirtyFlag as q,
  TextAlign as r,
  Text as s,
  BackgroundSize as t,
  BestFit as u,
  ClippingController as v,
  FontKerning as w,
  FontRegistry as x,
  Frame as y,
  MaterialController as z
};
//# sourceMappingURL=keyboard-BPidYqhX.js.map
