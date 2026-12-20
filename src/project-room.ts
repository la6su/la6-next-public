import type { CaseId } from './cases'
import type { Lang } from './site'

export function projectRoom(id: CaseId, lang: Lang) {
  const prefix = lang === 'ru' ? '/ru' : ''
  return {
    href: `${prefix}/works/${id}`,
    galleryHref: `${prefix}/works#${id}`,
  }
}
