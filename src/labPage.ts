import { studyMedia } from './lab-media.ts'
import type { Lang } from './site.ts'

export const studyOrder = ['aperture', 'threshold', 'register', 'drape', 'july'] as const
export type Study = (typeof studyOrder)[number]

export function labStudies(lang: Lang) {
  const ru = lang === 'ru'
  const project = ru ? 'Кейс' : 'Case study'
  return {
    aperture: {
      title: ru ? 'Облачная воронка' : 'Cloud vortex',
      parameter: ru ? 'Глубина' : 'Depth',
      medium: ru ? 'Параллакс' : 'Parallax',
      caption: ru
        ? 'Мы собрали воронку из семи копий одного облака. Уберите дальние слои и сравните глубину.'
        : 'We built the vortex from seven copies of one cloud map. Remove the far layers and watch the vortex change.',
      note: ru
        ? 'У края воронки облака вращаются быстрее, чем в глубине. Запустите сцену и проведите по ней пальцем или нажмите стрелку на клавиатуре. Ближний слой сместится сильнее дальнего.'
        : 'Clouds spin faster at the rim than deep in the vortex. Start the scene and drag across it or use the arrow keys. Nearby layers shift further than distant ones.',
      poster: '/assets/lab/cloud-well-cover.webp',
      thumb: '/assets/lab/cloud-well-cover.webp',
      related: {
        href: '/blog/digital-places',
        label: ru ? 'Из журнала' : 'Journal',
        title: ru ? 'Сайт как место' : 'A website as a place',
      },
    },
    threshold: {
      title: ru ? 'Свет в проёме' : 'Light in a doorway',
      parameter: ru ? 'Свет' : 'Light',
      medium: ru ? 'Студия LA6' : 'LA6 studio',
      caption: ru
        ? 'Камера неподвижна. Как показать глубину проёма одним движением света?'
        : 'How do you reveal the depth of a doorway with one moving light and a fixed camera?',
      note: ru
        ? 'Мы проложили световую линию по внутренней грани проёма. Тёплый блик поднимается по бетону и огибает угол. Вся сцена занимает три секунды.'
        : 'We traced the inner edge of the doorway with a strip of light. In three seconds the warm glow climbs the concrete and rounds the corner.',
      runtime: '0:03',
      ...studyMedia.threshold,
      thumb: studyMedia.threshold.shots[1]!.src,
      phases: ru ? ['У порога', 'На стене', 'В углу'] : ['At the sill', 'On the wall', 'The turn'],
      observations: ru
        ? [
            'Тонкая полоса света появляется внизу, на уровне постамента.',
            'Свет уже на середине стены. На бетоне рядом с ним виден мягкий ореол.',
            'В углу полоса поворачивает влево и очерчивает верх проёма.',
          ]
        : [
            'A thin line of light appears at the level of the plinth.',
            'Halfway up the wall, a soft halo spreads across the concrete.',
            'The strip turns left, tracing the top of the opening.',
          ],
      related: {
        href: '/blog/technology-and-nature',
        label: ru ? 'Из журнала' : 'Journal',
        title: ru ? 'Технология как живая среда' : 'Technology as a living environment',
      },
    },
    register: {
      title: ru ? 'Смена плана' : 'Changing scale',
      parameter: ru ? 'Масштаб' : 'Scale',
      medium: 'Porsche 718 Spyder',
      caption: ru
        ? 'В одной раме движутся два снимка Porsche. На стыке видны оба плана.'
        : 'Slide the strip to the join between two photographs. You can see the full Porsche and a detail of its bodywork at once.',
      note: ru
        ? 'Рамка экрана остаётся на месте. Мы сдвигаем два снимка внутри неё, чтобы перейти от общего плана к крупному без приближения камеры.'
        : 'The screen stays fixed. We slide two photographs through it to cut from a wide shot to a close-up without moving the camera.',
      runtime: '0:03',
      ...studyMedia.register,
      thumb: studyMedia.register.shots[1]!.src,
      phases: ru ? ['Общий план', 'Сдвиг', 'Деталь'] : ['Wide shot', 'Slide', 'Detail'],
      observations: ru
        ? [
            'В кадре весь 718 Spyder. Над ним видна длинная полоса студийного света.',
            'Слева ещё видны задние фонари. Справа уже появились сиденья и обтекатели.',
            'Весь экран занимают обтекатели. Их изгиб повторяет отражение света на кузове.',
          ]
        : [
            'The full 718 Spyder sits below a strip of studio light.',
            'The tail lights are still visible on the left as the headrests enter on the right.',
            'The fairings fill the screen. A reflection traces their curves.',
          ],
      related: { href: '/works/porsche-718-spyder', label: project, title: 'Porsche 718 Spyder' },
    },
    drape: {
      title: ru ? 'Из образца в интерьер' : 'From sample to room',
      parameter: ru ? 'Материал' : 'Material',
      medium: 'Art Concept',
      caption: ru
        ? 'Проследите за бордовым платком от первого кадра до окна. По пути меняются его размер и форма.'
        : 'Follow the burgundy scarf from the opening shot to the window. Watch its size and shape change along the way.',
      note: ru
        ? 'В этюде Art Concept каждый материал задаёт свой переход. Дубовый образец становится паркетом, мозаика на мгновение закрывает кадр, а ткань разворачивается в штору.'
        : 'In the Art Concept film, each material carries the cut. Oak becomes parquet, mosaic tiles briefly fill the frame and the scarf unfolds into a curtain.',
      runtime: '0:10',
      ...studyMedia.drape,
      thumb: studyMedia.drape.shots[1]!.src,
      phases: ru ? ['Образцы', 'Мозаика', 'Ткань'] : ['Samples', 'Mosaic', 'Fabric'],
      observations: ru
        ? [
            'В руках три образца для пустой комнаты. Платок сложен за деревянной плашкой.',
            'Квадраты мозаики расходятся перед камерой. Между ними уже виден готовый пол.',
            'Верхний край ткани закрепился у потолка. Нижний ещё летит через комнату.',
          ]
        : [
            'Three samples for an empty room. The scarf is folded behind the oak.',
            'Tiles pass the lens, revealing the finished floor through the gaps.',
            'The fabric catches at the ceiling while its hem still floats across the room.',
          ],
      related: { href: '/works/art-concept', label: project, title: 'Art Concept' },
    },
    july: {
      title: ru ? 'Остановка по требованию' : 'Request stop',
      parameter: ru ? 'Марево' : 'Heat',
      medium: ru ? 'Личный этюд' : 'Personal study',
      poster: '/assets/studio/manifesto/july.webp',
      portrait: '/assets/studio/manifesto/july-tall.webp',
      thumb: '/assets/lab/july-preview.webp',
      caption: ru
        ? 'В жару дрожит воздух над асфальтом. Луг за дорогой остаётся в фокусе даже при сильном мареве.'
        : 'The air shimmers above the asphalt. Even in the strongest heat, the meadow stays sharp.',
      note: ru
        ? 'Июль в Чувашии. Мы разделили сцену на планы. Облака движутся сами по себе, у каждой коровы свой ритм, а маска по контуру дороги удерживает марево над асфальтом.'
        : 'July in Chuvashia. Clouds drift independently and each cow grazes at its own pace. A mask confines the heat shimmer to the road.',
      related: {
        href: '/works/embroidered-map-chuvashia',
        label: project,
        title: ru ? 'Вышитая карта Чувашии' : 'Embroidered Map of Chuvashia',
      },
    },
  }
}
