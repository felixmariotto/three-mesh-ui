import type { ComponentStateDefinition, StyleInput } from './types';
export interface StateTransitionResult {
    readonly changed: boolean;
    readonly attributes?: StyleInput;
    readonly onSet?: () => void;
}
export declare class StateController {
    private readonly states;
    private currentStateName;
    get currentState(): string | undefined;
    setupState(definition: ComponentStateDefinition): void;
    transitionTo(stateName: string): StateTransitionResult;
    clear(): void;
}
