import type { Lang } from './site.ts'

export function publicationDate(date: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date))
}

export const notes = {
  idle: {
    path: '/blog/digital-places',
    anchor: 'digital-places',
    photo: '/assets/lab/july-journal-cover.webp',
    full: '/assets/lab/july-journal-cover.webp',
    srcset: '/assets/lab/july-journal-cover.webp 1932w',
    ru: {
      topic: 'Идеи',
      title: 'Сайт как место',
      lead: 'Почему цифровому пространству нужны характер, ритм и свобода исследования.',
      alt: 'Летний луг с коровами и остановкой у дороги.',
      chapters: [
        {
          label: 'Пространство',
          title: 'Куда мы попадаем',
          text: [
            'Сайт начинается с ощущения. До того как посетитель прочитает заголовок, он замечает свет, масштаб и движение. Эти детали помогают понять характер места.',
            'Нам интересно создавать пространства, в которых можно задержаться и что-то обнаружить. При этом путь к работам, услугам и контакту должен оставаться ясным.',
          ],
        },
        {
          label: 'Движение',
          title: 'Ритм вместо спешки',
          text: [
            'Переход между экранами задаёт темп. Он может подготовить взгляд к новому содержанию, показать связь между страницами или дать время заметить деталь.',
            'Мы ищем для каждого движения причину. Если анимация мешает чтению или замедляет выбор, ей требуется другая роль или более спокойный темп.',
          ],
        },
        {
          label: 'Выбор',
          title: 'Свобода посетителя',
          text: [
            'Исследование ценно, когда у человека есть выбор. Можно рассмотреть сцену, сразу перейти к делу или вернуться к тому, что заинтересовало.',
            'Поэтому рядом с объёмом и графикой остаются понятные ссылки, клавиатурное управление и облегчённый режим. Атмосфера работает лучше, когда ей доверяют.',
          ],
        },
      ],
    },
    en: {
      topic: 'Ideas',
      title: 'A website as a place',
      lead: 'Why a digital space needs character, rhythm and room to explore.',
      alt: 'A summer meadow with cows and a roadside shelter.',
      chapters: [
        {
          label: 'Space',
          title: 'Where we arrive',
          text: [
            'A site begins with a feeling. Before reading a headline, a visitor notices light, scale and movement. These details establish the character of a place.',
            'We are interested in spaces where people can pause and discover something. The way to the work, services and contact should still be clear.',
          ],
        },
        {
          label: 'Motion',
          title: 'Rhythm over urgency',
          text: [
            'A transition sets the pace. It can prepare the eye for new content, connect two pages or leave time to notice a detail.',
            'We look for a reason for each movement. If animation interrupts reading or slows a choice, it needs a different role or a gentler pace.',
          ],
        },
        {
          label: 'Choice',
          title: 'Room to choose',
          text: [
            'Exploration matters when the visitor has a choice. They can look around, go straight to the work or return to something that caught their attention.',
            'Clear links, keyboard controls and a lightweight mode belong alongside the imagery. Atmosphere works best when people feel at ease in it.',
          ],
        },
      ],
    },
    date: '2026-12-20T10:00:00Z',
  },
  portal: {
    path: '/blog/technology-and-nature',
    anchor: 'technology-and-nature',
    photo: '/assets/studio/journal/living-environment-640.webp',
    full: '/assets/studio/journal/living-environment-1672.webp',
    srcset:
      '/assets/studio/journal/living-environment-640.webp 640w, /assets/studio/journal/living-environment-1280.webp 1280w, /assets/studio/journal/living-environment-1672.webp 1672w',
    ru: {
      topic: 'Цифровая культура',
      title: 'Технология как живая среда',
      lead: 'Что происходит, когда точные цифровые формы встречаются с несовершенством, светом и временем.',
      alt: 'Органические формы и светящиеся нити среди стекла и металла.',
      chapters: [
        {
          label: 'Материал',
          title: 'За пределами гладкого экрана',
          text: [
            'Цифровые изображения часто стремятся к идеальной поверхности. Нас привлекает и другое: след материала, неравномерный свет, плотность воздуха и детали, которые нельзя прочитать мгновенно.',
            'Такие особенности не делают изображение автоматически живым. Они помогают создать ощущение времени и места, если подчинены общей идее.',
          ],
        },
        {
          label: 'Контраст',
          title: 'Органическое и точное',
          text: [
            'Строгая геометрия может соседствовать с чем-то изменчивым. Свет проходит по краю портала, изображение отражается на полу, знакомая форма обрастает тонкими структурами.',
            'Нас интересует не украшение технологии природой, а напряжение между порядком и непредсказуемостью. Из него может возникнуть собственный характер пространства.',
          ],
        },
        {
          label: 'Практика',
          title: 'Эффект должен работать',
          text: [
            'Эксперимент становится частью проекта, когда помогает рассказать историю и остаётся доступным на разных устройствах. Каждая сцена требует своего масштаба и бюджета производительности.',
            'Лаборатория позволяет проверить такие идеи отдельно. В готовую работу попадает то, что поддерживает содержание и оставляет посетителю пространство для внимания.',
          ],
        },
      ],
    },
    en: {
      topic: 'Digital culture',
      title: 'Technology as a living environment',
      lead: 'What happens when precise digital forms meet imperfection, light and time.',
      alt: 'Organic forms and luminous filaments among glass and metal.',
      chapters: [
        {
          label: 'Material',
          title: 'Beyond the smooth screen',
          text: [
            'Digital images often aim for perfect surfaces. We are also drawn to traces of material, uneven light, atmospheric depth and details that take time to notice.',
            'These qualities do not make an image feel alive on their own. They can suggest time and place when they serve a shared idea.',
          ],
        },
        {
          label: 'Contrast',
          title: 'The organic and the precise',
          text: [
            'Strict geometry can sit alongside something changeable. Light travels around a portal, an image reflects on the floor, a familiar form gathers delicate structures.',
            'We are interested in the tension between order and unpredictability. It can give a space a character of its own.',
          ],
        },
        {
          label: 'Practice',
          title: 'Making an effect useful',
          text: [
            'An experiment belongs in a project when it helps tell a story and remains accessible across devices. Every scene has its own scale and performance budget.',
            'The Lab gives us room to test ideas separately. The work keeps what supports its content and leaves the visitor room to pay attention.',
          ],
        },
      ],
    },
    date: '2026-12-20T10:00:00Z',
  },
}
