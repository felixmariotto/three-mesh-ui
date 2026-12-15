import { type Material, Mesh, PlaneGeometry } from 'three'
import { FRAME_MESH_NAME } from '../core/constants'

let sharedFrameGeometry: PlaneGeometry | null = null

export function getSharedFrameGeometry(): PlaneGeometry {
  if (!sharedFrameGeometry) {
    sharedFrameGeometry = new PlaneGeometry(1, 1)
    sharedFrameGeometry.userData.isSharedGeometry = true
  }

  return sharedFrameGeometry
}

export function isSharedGeometry(geometry: unknown): boolean {
  const candidate = geometry as {
    userData?: { isSharedGeometry?: boolean }
  } | null

  return Boolean(candidate?.userData?.isSharedGeometry)
}

export function disposeSharedFrameGeometry(): void {
  if (sharedFrameGeometry) {
    sharedFrameGeometry.dispose()
    sharedFrameGeometry = null
  }
}

export class Frame extends Mesh {
  constructor(material: Material) {
    super(getSharedFrameGeometry(), material)
    this.castShadow = true
    this.receiveShadow = true
    this.name = FRAME_MESH_NAME
  }
}
