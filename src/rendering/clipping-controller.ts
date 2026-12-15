import { type Matrix4, Plane, Vector3 } from 'three'

export interface ClippingHostNode {
  readonly isBlock: boolean
  readonly parentUI: ClippingHostNode | null
  readonly matrixWorld: Matrix4
  getWidth(): number
  getHeight(): number
  getPadding(): number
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

    if (!parent || !host.isBlock || !parent.getHiddenOverflow()) {
      return []
    }

    const padding = parent.getPadding()
    const yLimit = parent.getHeight() / 2 - padding
    const xLimit = parent.getWidth() / 2 - padding
    const [bottom, top, left, right] = this.planePool

    bottom.set(NORMAL_BOTTOM, yLimit).applyMatrix4(parent.matrixWorld)
    top.set(NORMAL_TOP, yLimit).applyMatrix4(parent.matrixWorld)
    left.set(NORMAL_LEFT, xLimit).applyMatrix4(parent.matrixWorld)
    right.set(NORMAL_RIGHT, xLimit).applyMatrix4(parent.matrixWorld)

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
