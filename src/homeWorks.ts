import { cases, caseOrder, caseHero } from './cases'

export const homeWorks = caseOrder.map((id, index) => {
  const hero = caseHero(id)
  const panorama = cases[id].sliderPreview ?? hero
  return {
    id,
    index: `${String(index + 1).padStart(2, '0')} / ${String(caseOrder.length).padStart(2, '0')}`,
    title: cases[id].title,
    hero,
    panorama,
    category: cases[id].category,
    galleryCaption: cases[id].galleryCaption,
  }
})
