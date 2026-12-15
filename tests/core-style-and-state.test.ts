import { Color, Texture } from 'three'
import { describe, expect, it, vi } from 'vitest'
import {
  Block,
  createUIContext,
  DirtyFlag,
  StateController,
  StyleStore,
  type FontJson,
} from 'three-mesh-ui'
import robotoJson from '../examples/assets/Roboto-msdf.json'

describe('Core StyleStore, StateController and isolated UIContext', () => {
  it('resolves inherited properties through parent StyleStore and defaults', () => {
    const parentStore = new StyleStore()
    const childStore = new StyleStore()

    childStore.setParent(parentStore)
    parentStore.apply({
      input: { fontSize: 0.12, padding: 0.08 },
      nodeKind: { isBlock: true, isInlineBlock: false, isText: false },
    })

    expect(childStore.get('fontSize')).toBeCloseTo(0.12)
    expect(childStore.get('padding')).toBe(0)
  })

  it('computes precise DirtyFlag bitmasks without JSON.stringify', () => {
    const store = new StyleStore()
    const visualOnly = store.apply({
      input: {
        backgroundColor: new Color(0x123456),
        backgroundOpacity: 0.5,
      },
      nodeKind: { isBlock: true, isInlineBlock: false, isText: false },
    })

    expect(visualOnly.dirtyFlags).toBe(DirtyFlag.Visual)
    expect(visualOnly.propagateLayoutToRoot).toBe(false)

    const textParse = store.apply({
      input: { content: 'Updated' },
      nodeKind: { isBlock: false, isInlineBlock: false, isText: true },
    })

    expect(textParse.dirtyFlags & DirtyFlag.Parse).toBe(DirtyFlag.Parse)
    expect(textParse.dirtyFlags & DirtyFlag.Layout).toBe(DirtyFlag.Layout)
    expect(textParse.propagateLayoutToRoot).toBe(true)
  })

  it('manages state transitions and avoids redundant callbacks', () => {
    const controller = new StateController()
    const onEnter = vi.fn()

    controller.setupState({
      state: 'active',
      attributes: { backgroundOpacity: 1 },
      onSet: onEnter,
    })

    const first = controller.transitionTo('active')
    const second = controller.transitionTo('active')

    expect(first.changed).toBe(true)
    expect(first.attributes?.backgroundOpacity).toBe(1)
    expect(second.changed).toBe(false)
    expect(controller.currentState).toBe('active')
    expect(controller.states.active?.state).toBe('active')
    expect(controller.hasState('active')).toBe(true)
    expect(controller.hasState('idle')).toBe(false)
  })

  it('isolates contexts and cleans scheduler and font records on dispose()', () => {
    const ctxA = createUIContext()
    const ctxB = createUIContext()
    const texture = new Texture()

    ctxA.fonts.addFont({
      name: 'CtxAFont',
      json: robotoJson as unknown as FontJson,
      texture,
    })

    const blockA = new Block({
      context: ctxA,
      width: 1,
      height: 0.5,
      fontFamily: 'CtxAFont',
      fontTexture: texture,
    })

    expect(ctxA.scheduler.registeredCount).toBe(1)
    expect(ctxB.scheduler.registeredCount).toBe(0)
    expect(ctxA.fonts.recordCount).toBe(1)

    blockA.dispose()

    expect(ctxA.scheduler.registeredCount).toBe(0)
    expect(ctxA.fonts.recordCount).toBe(0)
  })
})
