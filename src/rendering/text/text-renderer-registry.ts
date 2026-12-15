import { MSDFTextRenderer } from './msdf-text-renderer'
import type { TextRenderer } from './text-renderer.interface'

export class TextRendererRegistry {
  private readonly renderers = new Map<string, TextRenderer>()

  constructor() {
    this.register(new MSDFTextRenderer())
  }

  register(renderer: TextRenderer): void {
    this.renderers.set(renderer.type, renderer)
  }

  get(type: string): TextRenderer | undefined {
    return this.renderers.get(type)
  }

  has(type: string): boolean {
    return this.renderers.has(type)
  }
}
