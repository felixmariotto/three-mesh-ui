import type { ResolvedSpacing, SpacingValue } from '../core/types'

export function resolveSpacing(value: SpacingValue): ResolvedSpacing {
  if (typeof value === 'number') {
    return {
      top: value,
      right: value,
      bottom: value,
      left: value,
    }
  }

  if (value.length === 2) {
    return {
      top: value[0],
      right: value[1],
      bottom: value[0],
      left: value[1],
    }
  }

  return {
    top: value[0],
    right: value[1],
    bottom: value[2],
    left: value[3],
  }
}
