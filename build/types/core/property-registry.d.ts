import type { StyleProperties } from './types';
export interface PropertyDescriptor<K extends keyof StyleProperties> {
    readonly defaultValue: () => StyleProperties[K];
    readonly inheritable: boolean;
    readonly dirtyFlags: number;
    readonly parseOnText?: boolean;
    readonly parseOnBlockBestFit?: boolean;
    readonly parseOnInlineBlock?: boolean;
    readonly propagateLayoutToRoot?: boolean;
}
export type PropertyRegistryMap = {
    [K in keyof StyleProperties]: PropertyDescriptor<K>;
};
export declare const PROPERTY_REGISTRY: PropertyRegistryMap;
export declare function isKnownStyleProperty(key: string): key is keyof StyleProperties;
