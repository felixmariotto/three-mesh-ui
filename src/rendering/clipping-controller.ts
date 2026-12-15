import { type Matrix4, Plane, Vector3 } from 'three'
import type { ResolvedSpacing } from '../core/types'

export interface ClippingHostNode {
  readonly parentUI: ClippingHostNode | null
  readonly matrixWorld: Matrix4
  getWidth(): number
  getHeight(): number
  getResolvedPadding(): ResolvedSpacing
  getHiddenOverflow(): boolean
  getLocalClippingPlanes(): readonly Plane[]
}

const NORMAL_BOTTOM = new Vector3(0, 1, 0)
const NORMAL_TOP = new Vector3(0, -1, 0)
const NORMAL_LEFT = new Vector3(1, 0, 0)
const NORMAL_RIGHT = new Vector3(-1, 0, 0)

export class ClippingController {
  private readonly planePool: readonly [Plane, Plane, Plane, Plane] = [
    new Plane(),
    new Plane(),
    new Plane(),
    new Plane(),
  ]
  private readonly collectedPlanes: Plane[] = []

  updateLocalPlanes(host: ClippingHostNode): readonly Plane[] {
    const parent = host.parentUI

    if (!parent || !parent.getHiddenOverflow()) {
      return []
    }

    const pad = parent.getResolvedPadding()
    const halfWidth = parent.getWidth() / 2
    const halfHeight = parent.getHeight() / 2
    const [bottom, top, left, right] = this.planePool

    bottom.set(NORMAL_BOTTOM, halfHeight - pad.bottom).applyMatrix4(
      parent.matrixWorld,
    )
    top.set(NORMAL_TOP, halfHeight - pad.top).applyMatrix4(parent.matrixWorld)
    left.set(NORMAL_LEFT, halfWidth - pad.left).applyMatrix4(parent.matrixWorld)
    right.set(NORMAL_RIGHT, halfWidth - pad.right).applyMatrix4(
      parent.matrixWorld,
    )

    return this.planePool
  }

  collectPlanes(host: ClippingHostNode): Plane[] {
    this.collectedPlanes.length = 0

    let current: ClippingHostNode | null = host

    while (current && current.parentUI) {
      const local = current.getLocalClippingPlanes()

      for (const plane of local) {
        this.collectedPlanes.push(plane)
      }

      current = current.parentUI
    }

    return this.collectedPlanes
  }
}
