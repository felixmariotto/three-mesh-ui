import { DirtyFlag } from './constants'
import type { UpdatableNode } from './types'

export interface RequestUpdateParams {
  readonly node: UpdatableNode
  readonly flags: number
}

export class UpdateScheduler {
  private readonly components = new Set<UpdatableNode>()
  private readonly pendingFlags = new Map<number, number>()

  register(node: UpdatableNode): void {
    this.components.add(node)
  }

  unregister(node: UpdatableNode): void {
    this.components.delete(node)
    this.pendingFlags.delete(node.id)
  }

  requestUpdate(params: RequestUpdateParams): void {
    const { node, flags } = params

    if (flags === DirtyFlag.None) {
      return
    }

    node.traverse((child) => {
      const candidate = child as Partial<UpdatableNode>

      if (!candidate.isUI || typeof candidate.id !== 'number') {
        return
      }

      const existing = this.pendingFlags.get(candidate.id) ?? DirtyFlag.None

      this.pendingFlags.set(candidate.id, existing | flags)
    })
  }

  update(): void {
    if (this.pendingFlags.size === 0) {
      return
    }

    const roots: UpdatableNode[] = []

    for (const component of this.components) {
      if (!component.parentUI) {
        roots.push(component)
      }
    }

    for (const root of roots) {
      this.traverseParsing(root)
    }

    for (const root of roots) {
      this.traverseUpdates(root)
    }
  }

  get registeredCount(): number {
    return this.components.size
  }

  private traverseParsing(node: UpdatableNode): void {
    const flags = this.pendingFlags.get(node.id) ?? DirtyFlag.None

    if ((flags & DirtyFlag.Parse) !== 0) {
      node.parseParams()
      this.pendingFlags.set(node.id, flags & ~DirtyFlag.Parse)
    }

    for (const child of node.childrenUIs) {
      this.traverseParsing(child)
    }
  }

  private traverseUpdates(node: UpdatableNode): void {
    const flags = this.pendingFlags.get(node.id) ?? DirtyFlag.None

    this.pendingFlags.delete(node.id)

    if ((flags & DirtyFlag.Layout) !== 0) {
      node.updateLayout()
    }

    if ((flags & DirtyFlag.Visual) !== 0) {
      node.updateInner()
    }

    for (const child of node.childrenUIs) {
      this.traverseUpdates(child)
    }

    if (flags !== DirtyFlag.None) {
      node.onAfterUpdate()
    }
  }
}
