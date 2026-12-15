import { FontRegistry } from './font-registry'
import { UpdateScheduler } from './update-scheduler'
import { TextRendererRegistry } from '../rendering/text/text-renderer-registry'

export class UIContext {
  readonly scheduler: UpdateScheduler
  readonly fonts: FontRegistry
  readonly textRenderers: TextRendererRegistry

  constructor() {
    this.scheduler = new UpdateScheduler()
    this.fonts = new FontRegistry()
    this.textRenderers = new TextRendererRegistry()
  }

  update(): void {
    this.scheduler.update()
  }
}

let defaultContext: UIContext | null = null

export function createUIContext(): UIContext {
  return new UIContext()
}

export function getDefaultUIContext(): UIContext {
  if (!defaultContext) {
    defaultContext = new UIContext()
  }

  return defaultContext
}
