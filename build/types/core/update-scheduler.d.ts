import type { UpdatableNode } from './types';
export interface RequestUpdateParams {
    readonly node: UpdatableNode;
    readonly flags: number;
}
export declare class UpdateScheduler {
    private readonly components;
    private readonly pendingFlags;
    register(node: UpdatableNode): void;
    unregister(node: UpdatableNode): void;
    requestUpdate(params: RequestUpdateParams): void;
    update(): void;
    get registeredCount(): number;
    private traverseParsing;
    private traverseUpdates;
}
