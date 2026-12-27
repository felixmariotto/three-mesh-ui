import {
  BoxGeometry,
  Color,
  Group,
  type Mesh,
  type MeshBasicMaterial,
  Mesh as ThreeMesh,
  MeshBasicMaterial as ThreeMeshBasicMaterial,
  PerspectiveCamera,
  Quaternion,
  type ShaderMaterial,
} from 'three'
import { describe, expect, it, vi } from 'vitest'
import {
  Block,
  createUIContext,
  GazePointer,
  GazeReticle,
  type GazeXRSessionLike,
  InteractionManager,
} from 'three-vr-ui'

function createMockXRSession(): GazeXRSessionLike & {
  emit(type: string): void
} {
  const listeners = new Map<string, Set<() => void>>()

  return {
    addEventListener(type: string, listener: () => void) {
      let set = listeners.get(type)

      if (!set) {
        set = new Set()
        listeners.set(type, set)
      }

      set.add(listener)
    },
    removeEventListener(type: string, listener: () => void) {
      listeners.get(type)?.delete(listener)
    },
    emit(type: string) {
      const set = listeners.get(type)

      if (set) {
        for (const listener of set) {
          listener()
        }
      }
    },
  }
}

function createSceneWithButton(z = -2) {
  const context = createUIContext()
  const root = new Group()
  const camera = new PerspectiveCamera(70, 1, 0.1, 100)
  const button = new Block({ context, width: 1, height: 1 })

  camera.position.set(0, 0, 0)
  camera.lookAt(0, 0, -1)
  camera.updateMatrixWorld(true)

  button.position.set(0, 0, z)
  button.setupState({ state: 'idle' })
  button.setupState({ state: 'hovered' })
  button.setupState({ state: 'selected' })
  root.add(button)
  context.update(0)
  root.updateMatrixWorld(true)

  const interaction = new InteractionManager()

  return { context, root, camera, button, interaction }
}

describe('GazePointer and GazeReticle', () => {
  it('projects gaze ray from camera and handles manual select and trigger()', () => {
    const { camera, button, interaction } = createSceneWithButton(-2)
    const onHover = vi.fn()
    const onSelectStart = vi.fn()
    const onSelectEnd = vi.fn()
    const onClick = vi.fn()

    interaction.add(button, { onHover, onSelectStart, onSelectEnd, onClick })

    const gaze = new GazePointer({ camera, interaction })

    expect(gaze.reticle).toBeInstanceOf(GazeReticle)

    // Safe no-op before hovering anything
    gaze.trigger()
    expect(onClick).not.toHaveBeenCalled()

    const hit = gaze.update(0.016)

    expect(hit?.node).toBe(button)
    expect(button.currentState).toBe('hovered')
    expect(onHover).toHaveBeenCalledTimes(1)

    // Manual select cycle
    gaze.setSelecting(true)
    gaze.update(0.016)
    expect(button.currentState).toBe('selected')
    expect(onSelectStart).toHaveBeenCalledTimes(1)

    gaze.setSelecting(false)
    gaze.update(0.016)
    expect(button.currentState).toBe('hovered')
    expect(onSelectEnd).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledTimes(1)

    // Immediate trigger() pulse
    gaze.trigger()
    expect(onSelectStart).toHaveBeenCalledTimes(2)
    expect(onSelectEnd).toHaveBeenCalledTimes(2)
    expect(onClick).toHaveBeenCalledTimes(2)

    gaze.dispose()
    interaction.dispose()
    button.dispose()
  })

  it('handles DOM pointer events including pointercancel and pointerleave', () => {
    const { camera, button, interaction } = createSceneWithButton(-2)
    const domElement = document.createElement('div')
    const onClick = vi.fn()

    interaction.add(button, { onClick })

    const gaze = new GazePointer({ camera, interaction, domElement })

    domElement.dispatchEvent(new Event('pointerdown'))
    expect(gaze.isSelecting).toBe(true)
    gaze.update(0.016)
    expect(button.currentState).toBe('selected')

    domElement.dispatchEvent(new Event('pointerup'))
    expect(gaze.isSelecting).toBe(false)
    gaze.update(0.016)
    expect(onClick).toHaveBeenCalledTimes(1)

    domElement.dispatchEvent(new Event('pointerdown'))
    expect(gaze.isSelecting).toBe(true)
    domElement.dispatchEvent(new Event('pointercancel'))
    expect(gaze.isSelecting).toBe(false)

    domElement.dispatchEvent(new Event('pointerdown'))
    expect(gaze.isSelecting).toBe(true)
    domElement.dispatchEvent(new Event('pointerleave'))
    expect(gaze.isSelecting).toBe(false)

    gaze.dispose()
    interaction.dispose()
    button.dispose()
  })

  it('handles XRSession selectstart/selectend and cleans up when switching sessions', () => {
    const { camera, button, interaction } = createSceneWithButton(-2)
    const sessionA = createMockXRSession()
    const sessionB = createMockXRSession()
    const onClick = vi.fn()

    interaction.add(button, { onClick })

    const gaze = new GazePointer({
      camera,
      interaction,
      xrSession: sessionA,
    })

    gaze.update(0.016)
    sessionA.emit('selectstart')
    gaze.update(0.016)
    expect(button.currentState).toBe('selected')

    sessionA.emit('selectend')
    gaze.update(0.016)
    expect(onClick).toHaveBeenCalledTimes(1)

    // Switch session: old session should no longer drive selection
    gaze.setXRSession(sessionB)
    sessionA.emit('selectstart')
    expect(gaze.isSelecting).toBe(false)

    sessionB.emit('selectstart')
    expect(gaze.isSelecting).toBe(true)
    sessionB.emit('selectend')
    expect(gaze.isSelecting).toBe(false)

    gaze.setXRSession(null)
    sessionB.emit('selectstart')
    expect(gaze.isSelecting).toBe(false)

    gaze.dispose()
    interaction.dispose()
    button.dispose()
  })

  it('advances dwell progress, fires once per gaze, resets on leave, and prevents double-click after tap', () => {
    const { camera, button, interaction } = createSceneWithButton(-2)
    const onClick = vi.fn()

    interaction.add(button, { onClick })

    const gaze = new GazePointer({
      camera,
      interaction,
      dwellTime: 1.0,
    })

    gaze.update(0.4)
    expect(gaze.dwellProgress).toBeCloseTo(0.4)
    expect(onClick).not.toHaveBeenCalled()

    gaze.update(0.4)
    expect(gaze.dwellProgress).toBeCloseTo(0.8)
    expect(onClick).not.toHaveBeenCalled()

    // Reach dwell threshold => single click
    gaze.update(0.3)
    expect(gaze.dwellProgress).toBe(0)
    expect(onClick).toHaveBeenCalledTimes(1)

    // Continuing to stare does not fire again
    gaze.update(2.0)
    expect(gaze.dwellProgress).toBe(0)
    expect(onClick).toHaveBeenCalledTimes(1)

    // Look away => reset dwell
    camera.lookAt(5, 5, -1)
    camera.updateMatrixWorld(true)
    gaze.update(0.1)
    expect(gaze.dwellProgress).toBe(0)

    // Look back and tap manually => dwell should not fire right after
    camera.lookAt(0, 0, -1)
    camera.updateMatrixWorld(true)
    gaze.update(0.2)
    expect(gaze.dwellProgress).toBeCloseTo(0.2)

    gaze.setSelecting(true)
    gaze.update(0.1)
    expect(gaze.dwellProgress).toBe(0)

    gaze.setSelecting(false)
    gaze.update(0.1)
    expect(onClick).toHaveBeenCalledTimes(2)

    // Even after waiting past dwellTime on the same target, no double-click
    gaze.update(2.0)
    expect(onClick).toHaveBeenCalledTimes(2)

    // Disable dwell
    gaze.setDwellTime(null)
    camera.lookAt(5, 5, -1)
    camera.updateMatrixWorld(true)
    gaze.update(0.1)
    camera.lookAt(0, 0, -1)
    camera.updateMatrixWorld(true)
    gaze.update(2.0)
    expect(gaze.dwellProgress).toBe(0)
    expect(onClick).toHaveBeenCalledTimes(2)

    gaze.dispose()
    interaction.dispose()
    button.dispose()
  })

  it('updates default reticle color, hoverScale, dwell ring, and position', () => {
    const { camera, button, interaction } = createSceneWithButton(-2)

    interaction.add(button)

    const gaze = new GazePointer({
      camera,
      interaction,
      dwellTime: 1.0,
      reticle: {
        color: 0x112233,
        hoverColor: 0xaabbcc,
        hoverScale: 1.3,
        distance: 3,
        surfaceOffset: 0.05,
      },
    })

    const reticle = gaze.reticle!
    const contentGroup = reticle.children[0] as Group
    const dotMesh = contentGroup.children[0] as Mesh
    const dotMaterial = dotMesh.material as MeshBasicMaterial
    const ringMesh = contentGroup.children[1] as Mesh
    const ringMaterial = ringMesh.material as ShaderMaterial

    // Idle state (miss)
    camera.lookAt(5, 5, -1)
    camera.updateMatrixWorld(true)
    gaze.update(0.1)

    expect(dotMaterial.color.getHex()).toBe(0x112233)
    expect(contentGroup.scale.x).toBeCloseTo(1)
    expect(ringMesh.visible).toBe(false)
    expect(reticle.position.length()).toBeCloseTo(3)

    // Hovered state (hit) with dwell progress
    camera.lookAt(0, 0, -1)
    camera.updateMatrixWorld(true)
    gaze.update(0.5)

    expect(dotMaterial.color.getHex()).toBe(0xaabbcc)
    expect(contentGroup.scale.x).toBeCloseTo(1.3)
    expect(ringMesh.visible).toBe(true)
    expect(ringMaterial.uniforms.uProgress.value).toBeCloseTo(0.5)
    expect(reticle.position.z).toBeCloseTo(-1.95, 2)

    // Dynamic setters
    reticle.setColor(0xff0000).setHoverColor(0x00ff00).setHoverScale(1.5)
    gaze.update(0.1)
    expect(dotMaterial.color.getHex()).toBe(0x00ff00)
    expect(contentGroup.scale.x).toBeCloseTo(1.5)
    expect(
      (ringMaterial.uniforms.uColor.value as Color).getHex(),
    ).toBe(0x00ff00)

    gaze.dispose()
    interaction.dispose()
    button.dispose()
  })

  it('supports custom reticleMesh without disposing user resources', () => {
    const { camera, button, interaction } = createSceneWithButton(-2)
    const geometry = new BoxGeometry(0.1, 0.1, 0.1)
    const material = new ThreeMeshBasicMaterial({ color: 0xffffff })
    const geoDisposeSpy = vi.spyOn(geometry, 'dispose')
    const matDisposeSpy = vi.spyOn(material, 'dispose')
    const customMesh = new ThreeMesh(geometry, material)

    customMesh.scale.set(2, 2, 2)
    interaction.add(button)

    const gaze = new GazePointer({
      camera,
      interaction,
      reticle: {
        reticleMesh: customMesh,
        hoverScale: 1.25,
      },
    })

    expect(gaze.reticle?.usesCustomMesh).toBe(true)

    gaze.update(0.016)
    expect(customMesh.scale.x).toBeCloseTo(2.5)
    expect(customMesh.scale.y).toBeCloseTo(2.5)
    expect(gaze.reticle?.quaternion.equals(camera.quaternion)).toBe(true)

    gaze.dispose()
    // Idempotent dispose
    gaze.dispose()

    expect(geoDisposeSpy).not.toHaveBeenCalled()
    expect(matDisposeSpy).not.toHaveBeenCalled()

    geometry.dispose()
    material.dispose()
    interaction.dispose()
    button.dispose()
  })

  it('supports headless mode (reticle: false) and enabled toggle', () => {
    const { camera, button, interaction } = createSceneWithButton(-2)

    interaction.add(button)

    const headlessGaze = new GazePointer({
      camera,
      interaction,
      reticle: false,
    })

    expect(headlessGaze.reticle).toBeNull()
    expect(headlessGaze.update(0.016)?.node).toBe(button)
    headlessGaze.dispose()

    const gaze = new GazePointer({ camera, interaction })

    gaze.setEnabled(false)
    expect(gaze.enabled).toBe(false)
    expect(gaze.reticle?.visible).toBe(false)
    expect(gaze.update(0.016)).toBeNull()

    gaze.setEnabled(true)
    expect(gaze.reticle?.visible).toBe(true)
    expect(gaze.update(0.016)?.node).toBe(button)

    gaze.dispose()
    interaction.dispose()
    button.dispose()
  })

  it('aligns reticle to camera world quaternion when inside a rotated rig', () => {
    const rig = new Group()
    const camera = new PerspectiveCamera(70, 1, 0.1, 100)
    const interaction = new InteractionManager()

    rig.rotation.y = Math.PI / 2
    camera.rotation.x = 0.25
    rig.add(camera)
    rig.updateMatrixWorld(true)

    const gaze = new GazePointer({ camera, interaction })
    const expectedWorldQuat = new Quaternion()

    camera.getWorldQuaternion(expectedWorldQuat)
    gaze.update(0.016)

    expect(gaze.reticle).not.toBeNull()
    expect(gaze.reticle!.quaternion.angleTo(expectedWorldQuat)).toBeLessThan(
      1e-5,
    )

    gaze.dispose()
    interaction.dispose()
  })
})
