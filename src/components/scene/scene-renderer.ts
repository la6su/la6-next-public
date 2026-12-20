import type { TresContext } from '@tresjs/core'
import { WebGPURenderer } from 'three/webgpu'

export class SceneRenderer extends WebGPURenderer {
  constructor(canvas: HTMLCanvasElement, fail: (error: unknown) => void) {
    super({ canvas, antialias: true, alpha: true })
    this.onDeviceLost = fail
    this.debug.onShaderError = () => fail(new Error('Scene shader failed'))
  }

  override async dispose() {
    // Tres can unmount during init. Three r186 calls setAnimationLoop on
    // disposal, which would retry a rejected init outside Tres's error handler.
    if (!this.initialized) {
      try {
        await this.init()
      } catch {
        return
      }
    }
    return super.dispose()
  }
}

export function stopAfterFrame(ctx: TresContext) {
  // VueUse queues the next frame after the render callback returns.
  queueMicrotask(ctx.renderer.loop.stop)
}
