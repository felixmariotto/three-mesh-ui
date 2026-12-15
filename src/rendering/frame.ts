import { type Material, Mesh, PlaneGeometry } from 'three'
import { FRAME_MESH_NAME } from '../core/constants'

export class Frame extends Mesh {
  constructor(material: Material) {
    const geometry = new PlaneGeometry()

    super(geometry, material)
    this.castShadow = true
    this.receiveShadow = true
    this.name = FRAME_MESH_NAME
  }
}
