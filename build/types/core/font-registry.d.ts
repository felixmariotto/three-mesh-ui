import { Texture } from 'three';
import type { FontAsset, FontJson, FontSubscriber } from './types';
export interface FontRecord {
    readonly component: FontSubscriber;
    jsonKey?: string;
    textureKey?: string;
    asset?: FontAsset;
}
export interface AddFontParams {
    readonly name: string;
    readonly json: FontJson;
    readonly texture?: Texture;
}
export declare function createFontAsset(params: AddFontParams): FontAsset;
export declare class FontRegistry {
    private readonly fileLoader;
    private readonly textureLoader;
    private readonly fonts;
    private readonly textures;
    private readonly requestedFonts;
    private readonly requestedTextures;
    private readonly records;
    addFont(params: AddFontParams): FontAsset;
    setFontFamily(subscriber: FontSubscriber, fontFamily: string | FontJson | FontAsset): void;
    setFontTexture(subscriber: FontSubscriber, textureOrUrl: string | Texture): void;
    getFontOf(subscriber: FontSubscriber): FontRecord | undefined;
    unregister(componentId: number): void;
    get recordCount(): number;
    private ensureRecord;
    private loadFontJson;
}
