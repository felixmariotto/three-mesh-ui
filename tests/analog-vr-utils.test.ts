import { describe, expect, it } from 'vitest'
import {
  ANALOG_VR_DEFAULTS,
  clampEyeSep,
  clampIpdOffset,
  clampK1,
} from '../examples/utils/analog-vr/types'

describe('analog-vr types & clamping utilities', () => {
  it('exposes expected default values for analog VR calibration', () => {
    expect(ANALOG_VR_DEFAULTS.k1).toBe(0.15)
    expect(ANALOG_VR_DEFAULTS.ipdOffset).toBe(-0.06)
    expect(ANALOG_VR_DEFAULTS.eyeSep).toBe(0.064)
    expect(ANALOG_VR_DEFAULTS.dwellTime).toBe(1.2)
  })

  it('clamps and rounds k1 distortion coefficient within [0, 0.4]', () => {
    expect(clampK1(-0.1)).toBe(0)
    expect(clampK1(0.150000001)).toBe(0.15)
    expect(clampK1(0.17)).toBe(0.17)
    expect(clampK1(0.9)).toBe(0.4)
  })

  it('clamps and rounds ipdOffset within [-0.12, 0.04]', () => {
    expect(clampIpdOffset(-0.5)).toBe(-0.12)
    expect(clampIpdOffset(-0.0550000001)).toBe(-0.055)
    expect(clampIpdOffset(0.025)).toBe(0.025)
    expect(clampIpdOffset(0.2)).toBe(0.04)
  })

  it('clamps and rounds eyeSep within [0.04, 0.085]', () => {
    expect(clampEyeSep(0.01)).toBe(0.04)
    expect(clampEyeSep(0.064)).toBe(0.064)
    expect(clampEyeSep(0.12)).toBe(0.085)
  })
})
