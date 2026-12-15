import { FontRegistry } from './font-registry';
import { UpdateScheduler } from './update-scheduler';
import { TextRendererRegistry } from '../rendering/text/text-renderer-registry';
export declare class UIContext {
    readonly scheduler: UpdateScheduler;
    readonly fonts: FontRegistry;
    readonly textRenderers: TextRendererRegistry;
    constructor();
    update(): void;
}
export declare function createUIContext(): UIContext;
export declare function getDefaultUIContext(): UIContext;
