import type { TresContext } from '@tresjs/core'
import type { Texture } from 'three/webgpu'
import type { SceneRenderer } from './scene-renderer'

export type CasePaint = (delta: number) => void
export interface SharedView {
  renderer: SceneRenderer
  context: TresContext
  cover(src: string): Texture<HTMLImageElement> | undefined
  request(paint: CasePaint): void
}

async function still(target: HTMLElement, shared?: SharedView) {
  const original = target.parentElement?.querySelector<HTMLImageElement>('.case-front-image')
  if (!original) return
  const src = original.currentSrc || original.src
  const cached = shared?.cover(src)
  if (cached) return cached
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

export async function loadCaseView(target: HTMLElement, shared?: SharedView) {
  const [image, { createApp }, { default: CaseStage }] = await Promise.all([
    still(target, shared),
    import('vue'),
    import('./CaseStage.vue'),
  ])
  return { image, createApp, CaseStage, shared }
}

export type CaseFrame = HTMLIFrameElement & { loadCaseView?: typeof loadCaseView }
