import type { NodeKindFlags, StyleInput, StyleProperties } from './types';
export interface StyleApplyResult {
    readonly dirtyFlags: number;
    readonly propagateLayoutToRoot: boolean;
    readonly fontFamilyChanged: boolean;
    readonly fontTextureChanged: boolean;
    readonly hasChanges: boolean;
}
export interface StyleApplyParams {
    readonly input: StyleInput;
    readonly nodeKind: NodeKindFlags;
}
export declare class StyleStore {
    private readonly values;
    private parentStore;
    setParent(parent: StyleStore | null): void;
    getLocal<K extends keyof StyleProperties>(key: K): StyleProperties[K] | undefined;
    setLocal<K extends keyof StyleProperties>(key: K, value: StyleProperties[K]): void;
    get<K extends keyof StyleProperties>(key: K): StyleProperties[K];
    apply(params: StyleApplyParams): StyleApplyResult;
}
