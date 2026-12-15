import type { KeymapDefinition, KeymapEntry } from './types';
export interface RegisterKeymapParams {
    readonly language: string;
    readonly layout: KeymapDefinition;
    readonly charsetCount?: number;
}
export declare class KeymapRegistry {
    private readonly entries;
    constructor();
    register(params: RegisterKeymapParams): void;
    resolve(language?: string): KeymapEntry;
    has(language: string): boolean;
}
export declare function getDefaultKeymapRegistry(): KeymapRegistry;
