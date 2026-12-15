import type { ComponentStateDefinition, StyleInput } from './types'

export interface StateTransitionResult {
  readonly changed: boolean
  readonly attributes?: StyleInput
  readonly onSet?: () => void
}

export class StateController {
  private readonly statesMap = new Map<string, ComponentStateDefinition>()
  private statesRecord: Record<string, ComponentStateDefinition> = {}
  private currentStateName: string | undefined = undefined

  get currentState(): string | undefined {
    return this.currentStateName
  }

  get states(): Readonly<Record<string, ComponentStateDefinition>> {
    return this.statesRecord
  }

  hasState(stateName: string): boolean {
    return this.statesMap.has(stateName)
  }

  setupState(definition: ComponentStateDefinition): void {
    this.statesMap.set(definition.state, definition)
    this.statesRecord[definition.state] = definition
  }

  transitionTo(stateName: string): StateTransitionResult {
    const savedState = this.statesMap.get(stateName)

    if (!savedState) {
      console.warn(`state "${stateName}" does not exist within this component`)

      return { changed: false }
    }

    if (stateName === this.currentStateName) {
      return { changed: false }
    }

    this.currentStateName = stateName

    return {
      changed: true,
      attributes: savedState.attributes,
      onSet: savedState.onSet,
    }
  }

  clear(): void {
    this.statesMap.clear()
    this.statesRecord = {}
    this.currentStateName = undefined
  }
}
