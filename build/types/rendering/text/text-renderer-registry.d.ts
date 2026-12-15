import type { TextRenderer } from './text-renderer.interface';
export declare class TextRendererRegistry {
    private readonly renderers;
    constructor();
    register(renderer: TextRenderer): void;
    get(type: string): TextRenderer | undefined;
    has(type: string): boolean;
}
