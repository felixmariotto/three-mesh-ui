const originalGetContext = HTMLCanvasElement.prototype.getContext

Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  configurable: true,
  writable: true,
  value(contextId: string, options?: unknown) {
    if (contextId === '2d') {
      return {
        canvas: this,
        fillStyle: '#ffffff',
        fillRect: () => undefined,
        clearRect: () => undefined,
        drawImage: () => undefined,
        getImageData: () => ({
          data: new Uint8ClampedArray(4),
          width: 1,
          height: 1,
        }),
        putImageData: () => undefined,
      }
    }

    if (typeof originalGetContext === 'function') {
      return originalGetContext.call(this, contextId as never, options as never)
    }

    return null
  },
})

Object.defineProperty(HTMLCanvasElement.prototype, 'toDataURL', {
  configurable: true,
  writable: true,
  value() {
    return 'data:image/png;base64,'
  },
})
