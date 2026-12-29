import {
  AlignContent,
  AlignItems,
  AlignSelf,
  GridAutoFlow,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  type AlignContentValue,
  type AlignItemsValue,
  type GridAutoFlowValue,
  type JustifyContentValue,
  type JustifyItemsValue,
} from './constants'
import { clampDimension, computeGapTotal } from './block-layout'
import {
  toResolvedSpacing,
  type MutableResolvedSpacing,
} from './spacing'
import type {
  BoxPosition,
  GridLayoutParams,
  GridMeasureParams,
  GridPlacementValue,
  GridTemplateValue,
  GridTrackSize,
  LayoutBoxInput,
} from './types'

const TRACK_KIND_FIXED = 0
const TRACK_KIND_AUTO = 1
const TRACK_KIND_FR = 2

const FR_EPSILON = 1e-9

interface NormalizedTrack {
  minKind: number
  minVal: number
  maxKind: number
  maxVal: number
}

interface ResolvedPlacement {
  hasExplicitStart: boolean
  start: number
  span: number
}

interface PlacedGridItem {
  childIndex: number
  colStart: number
  colSpan: number
  rowStart: number
  rowSpan: number
  hasExplicitCol: boolean
  hasExplicitRow: boolean
}

const SCRATCH_CONTAINER_PAD: MutableResolvedSpacing = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
}

const SCRATCH_CHILD_MARGIN: MutableResolvedSpacing = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
}

const SCRATCH_PLACEMENT: ResolvedPlacement = {
  hasExplicitStart: false,
  start: 0,
  span: 1,
}

const SCRATCH_AUTO_TRACK: NormalizedTrack = {
  minKind: TRACK_KIND_AUTO,
  minVal: 0,
  maxKind: TRACK_KIND_AUTO,
  maxVal: 0,
}

const COL_TRACK_POOL: NormalizedTrack[] = []
const ROW_TRACK_POOL: NormalizedTrack[] = []
const PLACED_ITEMS_POOL: PlacedGridItem[] = []
const COL_SIZES: number[] = []
const ROW_SIZES: number[] = []
const COL_STARTS: number[] = []
const ROW_STARTS: number[] = []
const ACTIVE_CHILD_IDS = new Set<number>()

let occupancyGrid = new Uint8Array(64)
let occupancyScratch = new Uint8Array(64)
let frozenFlags = new Uint8Array(16)

function ensureFrozenCapacity(size: number): void {
  if (frozenFlags.length < size) {
    frozenFlags = new Uint8Array(Math.max(size, frozenFlags.length * 2))
  }
}

function ensureOccupancyCapacity(size: number): void {
  if (occupancyGrid.length < size) {
    const nextLen = Math.max(size, occupancyGrid.length * 2)
    const next = new Uint8Array(nextLen)

    next.set(occupancyGrid)
    occupancyGrid = next
  }
}

function reStrideOccupancy(params: {
  readonly rows: number
  readonly oldCols: number
  readonly newCols: number
}): void {
  const { rows, oldCols, newCols } = params
  const needed = rows * newCols

  if (occupancyScratch.length < needed) {
    occupancyScratch = new Uint8Array(
      Math.max(needed, occupancyScratch.length * 2),
    )
  }

  occupancyScratch.fill(0, 0, needed)

  for (let r = 0; r < rows; r++) {
    const oldRowOffset = r * oldCols
    const newRowOffset = r * newCols

    for (let c = 0; c < oldCols; c++) {
      occupancyScratch[newRowOffset + c] = occupancyGrid[oldRowOffset + c]
    }
  }

  ensureOccupancyCapacity(needed)
  occupancyGrid.fill(0, 0, needed)

  for (let i = 0; i < needed; i++) {
    occupancyGrid[i] = occupancyScratch[i]
  }
}

function getPooledTrack(
  pool: NormalizedTrack[],
  index: number,
): NormalizedTrack {
  let track = pool[index]

  if (!track) {
    track = {
      minKind: TRACK_KIND_AUTO,
      minVal: 0,
      maxKind: TRACK_KIND_AUTO,
      maxVal: 0,
    }
    pool[index] = track
  }

  return track
}

function getPooledPlacedItem(index: number): PlacedGridItem {
  let item = PLACED_ITEMS_POOL[index]

  if (!item) {
    item = {
      childIndex: 0,
      colStart: 0,
      colSpan: 1,
      rowStart: 0,
      rowSpan: 1,
      hasExplicitCol: false,
      hasExplicitRow: false,
    }
    PLACED_ITEMS_POOL[index] = item
  }

  return item
}

function parseFrValue(value: string): number {
  if (!value.endsWith('fr')) {
    return 0
  }

  const parsed = Number.parseFloat(value.slice(0, -2))

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0
  }

  return parsed
}

function normalizeTrackSize(
  track: GridTrackSize | undefined,
  out: NormalizedTrack,
): void {
  if (track === undefined || track === 'auto') {
    out.minKind = TRACK_KIND_AUTO
    out.minVal = 0
    out.maxKind = TRACK_KIND_AUTO
    out.maxVal = 0

    return
  }

  if (typeof track === 'number') {
    const v = Number.isFinite(track) && track > 0 ? track : 0

    out.minKind = TRACK_KIND_FIXED
    out.minVal = v
    out.maxKind = TRACK_KIND_FIXED
    out.maxVal = v

    return
  }

  if (typeof track === 'string') {
    const fr = parseFrValue(track)

    out.minKind = TRACK_KIND_FIXED
    out.minVal = 0

    if (fr > 0) {
      out.maxKind = TRACK_KIND_FR
      out.maxVal = fr
    } else {
      out.maxKind = TRACK_KIND_FIXED
      out.maxVal = 0
    }

    return
  }

  if (track.min === 'auto') {
    out.minKind = TRACK_KIND_AUTO
    out.minVal = 0
  } else {
    const minV = Number.isFinite(track.min) && track.min > 0 ? track.min : 0

    out.minKind = TRACK_KIND_FIXED
    out.minVal = minV
  }

  if (track.max === 'auto') {
    out.maxKind = TRACK_KIND_AUTO
    out.maxVal = 0
  } else if (typeof track.max === 'number') {
    const maxV = Number.isFinite(track.max) && track.max > 0 ? track.max : 0

    out.maxKind = TRACK_KIND_FIXED
    out.maxVal =
      out.minKind === TRACK_KIND_FIXED && maxV < out.minVal
        ? out.minVal
        : maxV
  } else {
    const fr = parseFrValue(track.max)

    if (fr > 0) {
      out.maxKind = TRACK_KIND_FR
      out.maxVal = fr
    } else {
      out.maxKind = TRACK_KIND_FIXED
      out.maxVal = out.minKind === TRACK_KIND_FIXED ? out.minVal : 0
    }
  }
}

function getExplicitTrackCount(
  template: GridTemplateValue | undefined,
): number {
  if (template === undefined) {
    return 0
  }

  if (typeof template === 'number') {
    if (!Number.isFinite(template) || template <= 0) {
      return 0
    }

    return Math.floor(template)
  }

  return template.length
}

function materializeTracks(params: {
  readonly template: GridTemplateValue | undefined
  readonly autoTrack: GridTrackSize | undefined
  readonly totalCount: number
  readonly pool: NormalizedTrack[]
}): void {
  const { template, autoTrack, totalCount, pool } = params
  const explicitCount = getExplicitTrackCount(template)

  normalizeTrackSize(autoTrack, SCRATCH_AUTO_TRACK)

  for (let i = 0; i < totalCount; i++) {
    const target = getPooledTrack(pool, i)

    if (i < explicitCount) {
      if (typeof template === 'number') {
        target.minKind = TRACK_KIND_FIXED
        target.minVal = 0
        target.maxKind = TRACK_KIND_FR
        target.maxVal = 1
      } else if (template !== undefined) {
        normalizeTrackSize(template[i], target)
      }
    } else {
      target.minKind = SCRATCH_AUTO_TRACK.minKind
      target.minVal = SCRATCH_AUTO_TRACK.minVal
      target.maxKind = SCRATCH_AUTO_TRACK.maxKind
      target.maxVal = SCRATCH_AUTO_TRACK.maxVal
    }
  }
}

function resolvePlacement(
  value: GridPlacementValue | undefined,
  out: ResolvedPlacement,
): void {
  if (value === undefined) {
    out.hasExplicitStart = false
    out.start = 0
    out.span = 1

    return
  }

  if (typeof value === 'number') {
    const line = Number.isFinite(value) ? Math.floor(value) : 1

    out.hasExplicitStart = true
    out.start = Math.max(0, line - 1)
    out.span = 1

    return
  }

  const hasStart = value.start !== undefined && Number.isFinite(value.start)
  const hasEnd = value.end !== undefined && Number.isFinite(value.end)
  const rawSpan =
    value.span !== undefined && Number.isFinite(value.span)
      ? Math.max(1, Math.floor(value.span))
      : 1

  if (hasStart && hasEnd) {
    const s = Math.max(1, Math.floor(value.start!))
    const e = Math.floor(value.end!)

    out.hasExplicitStart = true
    out.start = s - 1
    out.span = Math.max(1, e - s)

    return
  }

  if (hasStart) {
    const s = Math.max(1, Math.floor(value.start!))

    out.hasExplicitStart = true
    out.start = s - 1
    out.span = rawSpan

    return
  }

  if (hasEnd) {
    const e = Math.max(1, Math.floor(value.end!))

    out.hasExplicitStart = true
    out.start = Math.max(0, e - rawSpan - 1)
    out.span = rawSpan

    return
  }

  out.hasExplicitStart = false
  out.start = 0
  out.span = rawSpan
}

function isRectFree(params: {
  readonly rowStart: number
  readonly rowSpan: number
  readonly colStart: number
  readonly colSpan: number
  readonly totalRows: number
  readonly totalCols: number
}): boolean {
  const { rowStart, rowSpan, colStart, colSpan, totalRows, totalCols } = params
  const rowEnd = Math.min(totalRows, rowStart + rowSpan)
  const colEnd = Math.min(totalCols, colStart + colSpan)

  for (let r = rowStart; r < rowEnd; r++) {
    const rowOffset = r * totalCols

    for (let c = colStart; c < colEnd; c++) {
      if (occupancyGrid[rowOffset + c] !== 0) {
        return false
      }
    }
  }

  return true
}

function markRectOccupied(params: {
  readonly rowStart: number
  readonly rowSpan: number
  readonly colStart: number
  readonly colSpan: number
  readonly totalCols: number
}): void {
  const { rowStart, rowSpan, colStart, colSpan, totalCols } = params

  for (let r = rowStart; r < rowStart + rowSpan; r++) {
    const rowOffset = r * totalCols

    for (let c = colStart; c < colStart + colSpan; c++) {
      occupancyGrid[rowOffset + c] = 1
    }
  }
}

interface PlacementResult {
  readonly totalCols: number
  readonly totalRows: number
}

function placeGridItems(params: {
  readonly children: readonly LayoutBoxInput[]
  readonly explicitCols: number
  readonly explicitRows: number
  readonly autoFlow: GridAutoFlowValue
}): PlacementResult {
  const { children, explicitCols, explicitRows, autoFlow } = params
  const count = children.length
  const isRowFlow = autoFlow !== GridAutoFlow.COLUMN

  let totalCols = isRowFlow
    ? Math.max(1, explicitCols)
    : Math.max(explicitCols, count > 0 ? 1 : 0)
  let totalRows = isRowFlow
    ? Math.max(explicitRows, count > 0 ? 1 : 0)
    : Math.max(1, explicitRows)

  for (let i = 0; i < count; i++) {
    const child = children[i]
    const item = getPooledPlacedItem(i)

    item.childIndex = i
    resolvePlacement(child.gridColumn, SCRATCH_PLACEMENT)
    item.hasExplicitCol = SCRATCH_PLACEMENT.hasExplicitStart
    item.colStart = SCRATCH_PLACEMENT.start
    item.colSpan = SCRATCH_PLACEMENT.span

    resolvePlacement(child.gridRow, SCRATCH_PLACEMENT)
    item.hasExplicitRow = SCRATCH_PLACEMENT.hasExplicitStart
    item.rowStart = SCRATCH_PLACEMENT.start
    item.rowSpan = SCRATCH_PLACEMENT.span

    if (item.hasExplicitCol) {
      totalCols = Math.max(totalCols, item.colStart + item.colSpan)
    }

    if (item.hasExplicitRow) {
      totalRows = Math.max(totalRows, item.rowStart + item.rowSpan)
    }

    if (isRowFlow && item.colSpan > totalCols) {
      totalCols = item.colSpan
    }

    if (!isRowFlow && item.rowSpan > totalRows) {
      totalRows = item.rowSpan
    }
  }

  const initialCells = totalRows * totalCols

  ensureOccupancyCapacity(initialCells)
  occupancyGrid.fill(0, 0, initialCells)

  const expandGrid = (nextRows: number, nextCols: number): void => {
    const targetRows = Math.max(totalRows, nextRows)
    const targetCols = Math.max(totalCols, nextCols)

    if (targetCols !== totalCols) {
      reStrideOccupancy({
        rows: totalRows,
        oldCols: totalCols,
        newCols: targetCols,
      })
      totalCols = targetCols
    }

    if (targetRows > totalRows) {
      const oldCells = totalRows * totalCols
      const newCells = targetRows * totalCols

      ensureOccupancyCapacity(newCells)
      occupancyGrid.fill(0, oldCells, newCells)
      totalRows = targetRows
    }
  }

  // Step 1: Definite in both axes
  for (let i = 0; i < count; i++) {
    const item = PLACED_ITEMS_POOL[i]

    if (item.hasExplicitCol && item.hasExplicitRow) {
      expandGrid(item.rowStart + item.rowSpan, item.colStart + item.colSpan)
      markRectOccupied({
        rowStart: item.rowStart,
        rowSpan: item.rowSpan,
        colStart: item.colStart,
        colSpan: item.colSpan,
        totalCols,
      })
    }
  }

  // Step 2: Definite in primary axis only
  for (let i = 0; i < count; i++) {
    const item = PLACED_ITEMS_POOL[i]

    if (isRowFlow && item.hasExplicitRow && !item.hasExplicitCol) {
      let col = 0

      while (
        !isRectFree({
          rowStart: item.rowStart,
          rowSpan: item.rowSpan,
          colStart: col,
          colSpan: item.colSpan,
          totalRows,
          totalCols,
        })
      ) {
        col += 1
      }

      item.colStart = col
      expandGrid(item.rowStart + item.rowSpan, col + item.colSpan)
      markRectOccupied({
        rowStart: item.rowStart,
        rowSpan: item.rowSpan,
        colStart: col,
        colSpan: item.colSpan,
        totalCols,
      })
    } else if (!isRowFlow && item.hasExplicitCol && !item.hasExplicitRow) {
      let row = 0

      while (
        !isRectFree({
          rowStart: row,
          rowSpan: item.rowSpan,
          colStart: item.colStart,
          colSpan: item.colSpan,
          totalRows,
          totalCols,
        })
      ) {
        row += 1
      }

      item.rowStart = row
      expandGrid(row + item.rowSpan, item.colStart + item.colSpan)
      markRectOccupied({
        rowStart: row,
        rowSpan: item.rowSpan,
        colStart: item.colStart,
        colSpan: item.colSpan,
        totalCols,
      })
    }
  }

  // Step 3: Auto-placed items
  let cursorRow = 0
  let cursorCol = 0

  for (let i = 0; i < count; i++) {
    const item = PLACED_ITEMS_POOL[i]

    if (item.hasExplicitCol && item.hasExplicitRow) {
      continue
    }

    if (isRowFlow && item.hasExplicitRow) {
      continue
    }

    if (!isRowFlow && item.hasExplicitCol) {
      continue
    }

    if (isRowFlow) {
      if (item.hasExplicitCol) {
        let r = cursorRow

        if (item.colStart < cursorCol) {
          r += 1
        }

        while (
          !isRectFree({
            rowStart: r,
            rowSpan: item.rowSpan,
            colStart: item.colStart,
            colSpan: item.colSpan,
            totalRows,
            totalCols,
          })
        ) {
          r += 1
        }

        item.rowStart = r
        expandGrid(r + item.rowSpan, item.colStart + item.colSpan)
        markRectOccupied({
          rowStart: r,
          rowSpan: item.rowSpan,
          colStart: item.colStart,
          colSpan: item.colSpan,
          totalCols,
        })
        cursorRow = r
        cursorCol = item.colStart + item.colSpan

        if (cursorCol >= totalCols) {
          cursorRow += 1
          cursorCol = 0
        }

        continue
      }

      let r = cursorRow
      let c = cursorCol

      while (true) {
        if (c + item.colSpan > totalCols) {
          r += 1
          c = 0
          continue
        }

        if (
          isRectFree({
            rowStart: r,
            rowSpan: item.rowSpan,
            colStart: c,
            colSpan: item.colSpan,
            totalRows,
            totalCols,
          })
        ) {
          break
        }

        c += 1
      }

      item.rowStart = r
      item.colStart = c
      expandGrid(r + item.rowSpan, c + item.colSpan)
      markRectOccupied({
        rowStart: r,
        rowSpan: item.rowSpan,
        colStart: c,
        colSpan: item.colSpan,
        totalCols,
      })
      cursorRow = r
      cursorCol = c + item.colSpan

      if (cursorCol >= totalCols) {
        cursorRow += 1
        cursorCol = 0
      }
    } else {
      if (item.hasExplicitRow) {
        let c = cursorCol

        if (item.rowStart < cursorRow) {
          c += 1
        }

        while (
          !isRectFree({
            rowStart: item.rowStart,
            rowSpan: item.rowSpan,
            colStart: c,
            colSpan: item.colSpan,
            totalRows,
            totalCols,
          })
        ) {
          c += 1
        }

        item.colStart = c
        expandGrid(item.rowStart + item.rowSpan, c + item.colSpan)
        markRectOccupied({
          rowStart: item.rowStart,
          rowSpan: item.rowSpan,
          colStart: c,
          colSpan: item.colSpan,
          totalCols,
        })
        cursorCol = c
        cursorRow = item.rowStart + item.rowSpan

        if (cursorRow >= totalRows) {
          cursorCol += 1
          cursorRow = 0
        }

        continue
      }

      let r = cursorRow
      let c = cursorCol

      while (true) {
        if (r + item.rowSpan > totalRows) {
          c += 1
          r = 0
          continue
        }

        if (
          isRectFree({
            rowStart: r,
            rowSpan: item.rowSpan,
            colStart: c,
            colSpan: item.colSpan,
            totalRows,
            totalCols,
          })
        ) {
          break
        }

        r += 1
      }

      item.rowStart = r
      item.colStart = c
      expandGrid(r + item.rowSpan, c + item.colSpan)
      markRectOccupied({
        rowStart: r,
        rowSpan: item.rowSpan,
        colStart: c,
        colSpan: item.colSpan,
        totalCols,
      })
      cursorCol = c
      cursorRow = r + item.rowSpan

      if (cursorRow >= totalRows) {
        cursorCol += 1
        cursorRow = 0
      }
    }
  }

  return { totalCols, totalRows }
}

function getItemOuterSize(child: LayoutBoxInput, isCol: boolean): number {
  const margin = toResolvedSpacing(child.margin, SCRATCH_CHILD_MARGIN)

  if (isCol) {
    return child.width + margin.left + margin.right
  }

  return child.height + margin.top + margin.bottom
}

function resolveAxisTrackSizes(params: {
  readonly tracks: readonly NormalizedTrack[]
  readonly trackCount: number
  readonly sizesOut: number[]
  readonly children: readonly LayoutBoxInput[]
  readonly itemCount: number
  readonly available: number
  readonly gap: number
  readonly isCol: boolean
}): void {
  const {
    tracks,
    trackCount,
    sizesOut,
    children,
    itemCount,
    available,
    gap,
    isCol,
  } = params

  sizesOut.length = trackCount

  // 1. Base sizes
  for (let t = 0; t < trackCount; t++) {
    const track = tracks[t]

    sizesOut[t] = track.minKind === TRACK_KIND_FIXED ? track.minVal : 0
  }

  // 2. Intrinsic contributions for span === 1
  for (let i = 0; i < itemCount; i++) {
    const item = PLACED_ITEMS_POOL[i]
    const span = isCol ? item.colSpan : item.rowSpan

    if (span !== 1) {
      continue
    }

    const start = isCol ? item.colStart : item.rowStart
    const track = tracks[start]

    if (
      track.minKind !== TRACK_KIND_AUTO
      && track.maxKind !== TRACK_KIND_AUTO
    ) {
      continue
    }

    const outer = getItemOuterSize(children[item.childIndex], isCol)

    if (outer > sizesOut[start]) {
      sizesOut[start] = outer
    }

    if (track.maxKind === TRACK_KIND_FIXED && sizesOut[start] > track.maxVal) {
      sizesOut[start] = track.maxVal
    }

    if (track.minKind === TRACK_KIND_FIXED && sizesOut[start] < track.minVal) {
      sizesOut[start] = track.minVal
    }
  }

  // 3. Intrinsic contributions for span > 1
  for (let i = 0; i < itemCount; i++) {
    const item = PLACED_ITEMS_POOL[i]
    const span = isCol ? item.colSpan : item.rowSpan

    if (span <= 1) {
      continue
    }

    const start = isCol ? item.colStart : item.rowStart
    const end = start + span
    const outer = getItemOuterSize(children[item.childIndex], isCol)

    let currentSpanSize = computeGapTotal(span, gap)
    let autoCount = 0
    let frCount = 0

    for (let t = start; t < end; t++) {
      const track = tracks[t]

      currentSpanSize += sizesOut[t]

      if (
        track.minKind === TRACK_KIND_AUTO
        || track.maxKind === TRACK_KIND_AUTO
      ) {
        autoCount += 1
      } else if (track.maxKind === TRACK_KIND_FR) {
        frCount += 1
      }
    }

    const deficit = outer - currentSpanSize

    if (deficit <= FR_EPSILON) {
      continue
    }

    if (autoCount > 0) {
      const share = deficit / autoCount

      for (let t = start; t < end; t++) {
        const track = tracks[t]

        if (
          track.minKind === TRACK_KIND_AUTO
          || track.maxKind === TRACK_KIND_AUTO
        ) {
          let next = sizesOut[t] + share

          if (track.maxKind === TRACK_KIND_FIXED && next > track.maxVal) {
            next = track.maxVal
          }

          sizesOut[t] = next
        }
      }
    } else if (frCount > 0 && !Number.isFinite(available)) {
      const share = deficit / frCount

      for (let t = start; t < end; t++) {
        if (tracks[t].maxKind === TRACK_KIND_FR) {
          sizesOut[t] += share
        }
      }
    }
  }

  // 4. Flexible (fr) tracks
  let hasFr = false

  for (let t = 0; t < trackCount; t++) {
    if (tracks[t].maxKind === TRACK_KIND_FR) {
      hasFr = true
      break
    }
  }

  if (!hasFr) {
    return
  }

  if (Number.isFinite(available)) {
    ensureFrozenCapacity(trackCount)

    let frozenUsed = computeGapTotal(trackCount, gap)

    for (let t = 0; t < trackCount; t++) {
      if (tracks[t].maxKind === TRACK_KIND_FR) {
        frozenFlags[t] = 0
      } else {
        frozenFlags[t] = 1
        frozenUsed += sizesOut[t]
      }
    }

    let remaining = Math.max(0, available - frozenUsed)

    for (let iter = 0; iter < trackCount; iter++) {
      let totalFr = 0

      for (let t = 0; t < trackCount; t++) {
        if (frozenFlags[t] === 0) {
          totalFr += tracks[t].maxVal
        }
      }

      if (totalFr <= FR_EPSILON || remaining <= FR_EPSILON) {
        break
      }

      let newlyFrozen = false

      for (let t = 0; t < trackCount; t++) {
        if (frozenFlags[t] !== 0) {
          continue
        }

        const share = remaining * (tracks[t].maxVal / totalFr)

        if (share < sizesOut[t] - FR_EPSILON) {
          frozenFlags[t] = 1
          remaining = Math.max(0, remaining - sizesOut[t])
          newlyFrozen = true
        }
      }

      if (newlyFrozen) {
        continue
      }

      for (let t = 0; t < trackCount; t++) {
        if (frozenFlags[t] === 0) {
          sizesOut[t] = remaining * (tracks[t].maxVal / totalFr)
        }
      }

      break
    }

    return
  }

  // Auto-sized container: compute proportional fr unit from items
  let frUnit = 0

  for (let i = 0; i < itemCount; i++) {
    const item = PLACED_ITEMS_POOL[i]
    const start = isCol ? item.colStart : item.rowStart
    const span = isCol ? item.colSpan : item.rowSpan
    const end = start + span

    let spanFr = 0
    let nonFrSize = computeGapTotal(span, gap)

    for (let t = start; t < end; t++) {
      if (tracks[t].maxKind === TRACK_KIND_FR) {
        spanFr += tracks[t].maxVal
      } else {
        nonFrSize += sizesOut[t]
      }
    }

    if (spanFr <= FR_EPSILON) {
      continue
    }

    const outer = getItemOuterSize(children[item.childIndex], isCol)
    const needed = Math.max(0, outer - nonFrSize)
    const candidate = needed / spanFr

    if (candidate > frUnit) {
      frUnit = candidate
    }
  }

  for (let t = 0; t < trackCount; t++) {
    if (tracks[t].maxKind === TRACK_KIND_FR) {
      const target = frUnit * tracks[t].maxVal

      if (target > sizesOut[t]) {
        sizesOut[t] = target
      }
    }
  }
}

function computeAxisTrackStarts(params: {
  readonly sizes: readonly number[]
  readonly count: number
  readonly startsOut: number[]
  readonly edgeStart: number
  readonly direction: 1 | -1
  readonly innerSize: number
  readonly gap: number
  readonly distribution: JustifyContentValue | AlignContentValue
}): void {
  const {
    sizes,
    count,
    startsOut,
    edgeStart,
    direction,
    innerSize,
    gap,
    distribution,
  } = params

  startsOut.length = count

  if (count === 0) {
    return
  }

  let used = computeGapTotal(count, gap)

  for (let i = 0; i < count; i++) {
    used += sizes[i]
  }

  const remaining = innerSize - used

  let startOffset = 0
  let extraStep = 0

  if (distribution === JustifyContent.CENTER) {
    startOffset = remaining / 2
  } else if (distribution === JustifyContent.END) {
    startOffset = remaining
  } else if (remaining > 0) {
    if (distribution === JustifyContent.SPACE_BETWEEN && count > 1) {
      extraStep = remaining / (count - 1)
    } else if (distribution === JustifyContent.SPACE_EVENLY) {
      extraStep = remaining / (count + 1)
      startOffset = extraStep
    } else if (distribution === JustifyContent.SPACE_AROUND) {
      extraStep = remaining / count
      startOffset = extraStep / 2
    }
  }

  let cursor = edgeStart + startOffset * direction

  for (let i = 0; i < count; i++) {
    startsOut[i] = cursor
    cursor += (sizes[i] + gap + extraStep) * direction
  }
}

export function measureGridSize(params: GridMeasureParams): {
  readonly width: number
  readonly height: number
} {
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
    children,
  } = params
  const colGap = Math.max(0, columnGap)
  const rGap = Math.max(0, rowGap)
  const explicitCols = getExplicitTrackCount(gridTemplateColumns)
  const explicitRows = getExplicitTrackCount(gridTemplateRows)

  if (children.length === 0) {
    let fixedWidth = 0

    if (explicitCols > 0) {
      materializeTracks({
        template: gridTemplateColumns,
        autoTrack: gridAutoColumns,
        totalCount: explicitCols,
        pool: COL_TRACK_POOL,
      })

      let hasAnyFixed = false

      for (let c = 0; c < explicitCols; c++) {
        if (COL_TRACK_POOL[c].minKind === TRACK_KIND_FIXED) {
          fixedWidth += COL_TRACK_POOL[c].minVal

          if (COL_TRACK_POOL[c].minVal > 0) {
            hasAnyFixed = true
          }
        }
      }

      if (hasAnyFixed) {
        fixedWidth += computeGapTotal(explicitCols, colGap)
      }
    }

    let fixedHeight = 0

    if (explicitRows > 0) {
      materializeTracks({
        template: gridTemplateRows,
        autoTrack: gridAutoRows,
        totalCount: explicitRows,
        pool: ROW_TRACK_POOL,
      })

      let hasAnyFixed = false

      for (let r = 0; r < explicitRows; r++) {
        if (ROW_TRACK_POOL[r].minKind === TRACK_KIND_FIXED) {
          fixedHeight += ROW_TRACK_POOL[r].minVal

          if (ROW_TRACK_POOL[r].minVal > 0) {
            hasAnyFixed = true
          }
        }
      }

      if (hasAnyFixed) {
        fixedHeight += computeGapTotal(explicitRows, rGap)
      }
    }

    return { width: fixedWidth, height: fixedHeight }
  }

  const { totalCols, totalRows } = placeGridItems({
    children,
    explicitCols,
    explicitRows,
    autoFlow: gridAutoFlow,
  })

  materializeTracks({
    template: gridTemplateColumns,
    autoTrack: gridAutoColumns,
    totalCount: totalCols,
    pool: COL_TRACK_POOL,
  })
  materializeTracks({
    template: gridTemplateRows,
    autoTrack: gridAutoRows,
    totalCount: totalRows,
    pool: ROW_TRACK_POOL,
  })

  resolveAxisTrackSizes({
    tracks: COL_TRACK_POOL,
    trackCount: totalCols,
    sizesOut: COL_SIZES,
    children,
    itemCount: children.length,
    available: availableWidth,
    gap: colGap,
    isCol: true,
  })
  resolveAxisTrackSizes({
    tracks: ROW_TRACK_POOL,
    trackCount: totalRows,
    sizesOut: ROW_SIZES,
    children,
    itemCount: children.length,
    available: availableHeight,
    gap: rGap,
    isCol: false,
  })

  let totalWidth = computeGapTotal(totalCols, colGap)

  for (let c = 0; c < totalCols; c++) {
    totalWidth += COL_SIZES[c]
  }

  let totalHeight = computeGapTotal(totalRows, rGap)

  for (let r = 0; r < totalRows; r++) {
    totalHeight += ROW_SIZES[r]
  }

  return { width: totalWidth, height: totalHeight }
}

export function computeGridChildrenLayout(
  params: GridLayoutParams,
): Map<number, BoxPosition> {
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
    out,
  } = params
  const positions = out ?? new Map<number, BoxPosition>()

  if (children.length === 0) {
    positions.clear()

    return positions
  }

  const pad = toResolvedSpacing(padding, SCRATCH_CONTAINER_PAD)
  const innerWidth = Math.max(0, containerWidth - pad.left - pad.right)
  const innerHeight = Math.max(0, containerHeight - pad.top - pad.bottom)
  const colGap = Math.max(0, columnGap)
  const rGap = Math.max(0, rowGap)
  const explicitCols = getExplicitTrackCount(gridTemplateColumns)
  const explicitRows = getExplicitTrackCount(gridTemplateRows)
  const { totalCols, totalRows } = placeGridItems({
    children,
    explicitCols,
    explicitRows,
    autoFlow: gridAutoFlow,
  })

  materializeTracks({
    template: gridTemplateColumns,
    autoTrack: gridAutoColumns,
    totalCount: totalCols,
    pool: COL_TRACK_POOL,
  })
  materializeTracks({
    template: gridTemplateRows,
    autoTrack: gridAutoRows,
    totalCount: totalRows,
    pool: ROW_TRACK_POOL,
  })

  resolveAxisTrackSizes({
    tracks: COL_TRACK_POOL,
    trackCount: totalCols,
    sizesOut: COL_SIZES,
    children,
    itemCount: children.length,
    available: innerWidth,
    gap: colGap,
    isCol: true,
  })
  resolveAxisTrackSizes({
    tracks: ROW_TRACK_POOL,
    trackCount: totalRows,
    sizesOut: ROW_SIZES,
    children,
    itemCount: children.length,
    available: innerHeight,
    gap: rGap,
    isCol: false,
  })

  computeAxisTrackStarts({
    sizes: COL_SIZES,
    count: totalCols,
    startsOut: COL_STARTS,
    edgeStart: -containerWidth / 2 + pad.left,
    direction: 1,
    innerSize: innerWidth,
    gap: colGap,
    distribution: justifyContent,
  })
  computeAxisTrackStarts({
    sizes: ROW_SIZES,
    count: totalRows,
    startsOut: ROW_STARTS,
    edgeStart: containerHeight / 2 - pad.top,
    direction: -1,
    innerSize: innerHeight,
    gap: rGap,
    distribution: alignContent,
  })

  ACTIVE_CHILD_IDS.clear()

  for (let i = 0; i < children.length; i++) {
    const item = PLACED_ITEMS_POOL[i]
    const child = children[item.childIndex]
    const margin = toResolvedSpacing(child.margin, SCRATCH_CHILD_MARGIN)
    const c0 = item.colStart
    const c1 = c0 + item.colSpan - 1
    const r0 = item.rowStart
    const r1 = r0 + item.rowSpan - 1
    const cellLeft = COL_STARTS[c0]
    const cellRight = COL_STARTS[c1] + COL_SIZES[c1]
    const cellWidth = Math.max(0, cellRight - cellLeft)
    const cellTop = ROW_STARTS[r0]
    const cellBottom = ROW_STARTS[r1] - ROW_SIZES[r1]
    const cellHeight = Math.max(0, cellTop - cellBottom)

    const effJustify: JustifyItemsValue =
      child.justifySelf && child.justifySelf !== JustifySelf.AUTO
        ? child.justifySelf
        : justifyItems
    const effAlign: AlignItemsValue =
      child.alignSelf && child.alignSelf !== AlignSelf.AUTO
        ? child.alignSelf
        : alignItems

    let effectiveWidth = child.width
    let isStretchedX = false

    if (
      effJustify === JustifyItems.STRETCH
      && child.hasExplicitWidth === false
    ) {
      const stretched = Math.max(0, cellWidth - margin.left - margin.right)

      effectiveWidth = clampDimension({
        value: stretched,
        min: child.minWidth,
        max: child.maxWidth,
      })
      isStretchedX = effectiveWidth >= stretched - FR_EPSILON
    }

    let effectiveHeight = child.height
    let isStretchedY = false

    if (effAlign === AlignItems.STRETCH && child.hasExplicitHeight === false) {
      const stretched = Math.max(0, cellHeight - margin.top - margin.bottom)

      effectiveHeight = clampDimension({
        value: stretched,
        min: child.minHeight,
        max: child.maxHeight,
      })
      isStretchedY = effectiveHeight >= stretched - FR_EPSILON
    }

    let x: number

    if (
      effJustify === JustifyItems.CENTER
      || (effJustify === JustifyItems.STRETCH && isStretchedX)
    ) {
      x = (cellLeft + cellRight) / 2 + (margin.left - margin.right) / 2
    } else if (effJustify === JustifyItems.END) {
      x = cellRight - margin.right - effectiveWidth / 2
    } else {
      x = cellLeft + margin.left + effectiveWidth / 2
    }

    let y: number

    if (
      effAlign === AlignItems.CENTER
      || (effAlign === AlignItems.STRETCH && isStretchedY)
    ) {
      y = (cellTop + cellBottom) / 2 + (margin.bottom - margin.top) / 2
    } else if (effAlign === AlignItems.END) {
      y = cellBottom + margin.bottom + effectiveHeight / 2
    } else {
      y = cellTop - margin.top - effectiveHeight / 2
    }

    ACTIVE_CHILD_IDS.add(child.id)

    let pos = positions.get(child.id)

    if (!pos) {
      pos = { x: 0, y: 0 }
      positions.set(child.id, pos)
    }

    pos.x = x
    pos.y = y
    pos.width = effectiveWidth
    pos.height = effectiveHeight
  }

  for (const existingId of positions.keys()) {
    if (!ACTIVE_CHILD_IDS.has(existingId)) {
      positions.delete(existingId)
    }
  }

  return positions
}
