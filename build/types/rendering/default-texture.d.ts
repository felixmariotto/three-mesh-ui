import { Texture } from 'three';
export type TaggedDefaultTexture = Texture & {
    isDefault?: boolean;
};
export declare function getDefaultTexture(): TaggedDefaultTexture;
