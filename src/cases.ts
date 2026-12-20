import type { Lang, RailStep } from './site.ts'

export type CaseId =
  | 'art-concept'
  | 'regionzhilstroy'
  | 'mospal'
  | 'porsche-718-spyder'
  | 'iserv'
  | 'myata-platinum'
  | 'itsalive-studio'
  | 'embroidered-map-chuvashia'

export interface CatalogPreview {
  fit?: 'contain'
  /** Fraction of the landscape gallery frame the 3D ribbon fills. */
  panoramaScale?: number
  sliderAlt?: Record<Lang, string>
  src: string
  srcset?: string
  heroSizes?: string
  width: number
  height: number
}

interface CaseData {
  chapters: RailStep[]
  galleryCaption: { subject: Record<Lang, string>; role: Record<Lang, string> }
  heroPreview?: CatalogPreview
  sliderPreview?: CatalogPreview
  catalogPreview?: CatalogPreview
  title: string
  url?: string
  storefronts?: string[]
  film?: { src: string; title: Record<Lang, string> }
  category: Record<Lang, string>
  /** Project-specific prompt shown beside the LA6 credit in the case exit. */
  contactLabel: Record<Lang, string>
  contactPrompt: Record<Lang, string>
  lead: Record<Lang, string>
  coverAlt: Record<Lang, string>
  light: string
  visual?: {
    cover: string
    alt: Record<Lang, string>
    caption: Record<Lang, string>
    description: Record<Lang, string>
  }
}

const keycap = '/assets/projects/iserv/keycap-'
const iservKeycap = {
  fit: 'contain',
  panoramaScale: 0.56,
  src: keycap + '960.webp',
  srcset: `${keycap}480.webp 480w, ${keycap}960.webp 960w, ${keycap}1440.webp 1440w`,
  width: 1440,
  height: 960,
  sliderAlt: {
    ru: 'Визуализация синей клавиши с логотипом iserv над оранжевым переключателем',
    en: 'Concept image of a navy keycap with the iserv wordmark above an orange switch',
  },
} satisfies CatalogPreview

function photoBanner(
  base: string,
  height: number,
  sliderAlt: Record<Lang, string>,
): CatalogPreview {
  return {
    fit: 'contain',
    src: base + '1600.webp',
    srcset: [800, 1600, 2400].map((w) => base + w + '.webp ' + w + 'w').join(', '),
    width: 2400,
    height,
    sliderAlt,
  }
}

const myataTable = {
  fit: 'contain',
  panoramaScale: 0.74,
  src: '/assets/projects/myata-platinum/scene-table-480.webp',
  srcset:
    '/assets/projects/myata-platinum/scene-table-480.webp 480w, /assets/projects/myata-platinum/scene-table-840.webp 840w, /assets/projects/myata-platinum/scene-table-1122.webp 1122w',
  width: 1122,
  height: 1402,
  sliderAlt: {
    ru: 'Телефон с меню Мяты и QR-код стола на мраморе',
    en: 'Myata’s menu on a phone beside the table QR code on marble',
  },
} satisfies CatalogPreview

const embroidery = '/assets/projects/embroidered-map-chuvashia/spief-'
const spiefMap = {
  fit: 'contain',
  panoramaScale: 0.72,
  heroSizes: 'clamp(88vw, 142vh, 100vw)',
  src: embroidery + '960.webp',
  srcset: `${embroidery}480.webp 480w, ${embroidery}960.webp 960w, ${embroidery}1280.webp 1280w, ${embroidery}1600.jpg 1600w, ${embroidery}1920.webp 1920w`,
  width: 1920,
  height: 1355,
  sliderAlt: {
    ru: 'Фрагмент вышитой карты регионов России. Чувашия обозначена жёлтым лоскутом с гербом.',
    en: 'Detail of the embroidered map of Russian regions, with Chuvashia marked by a yellow patch bearing its coat of arms.',
  },
} satisfies CatalogPreview

const regionHero = photoBanner('/assets/projects/regionzhilstroy/courtyard-home-', 1200, {
  ru: 'Во дворе дети забили мяч в ворота. За занавеской мальчик уснул с оранжевой книгой рядом с серым котом.',
  en: 'Children celebrate a goal in the courtyard. Beyond the curtain, a boy sleeps with an orange book beside a grey cat.',
})

const mospalHero = photoBanner('/assets/projects/mospal/tsvetvill-bouquet-', 1345, {
  ru: 'Девушка в голубом держит корзину с яркими цветами у садовой калитки.',
  en: 'A woman dressed in blue holds a basket of brightly coloured flowers at a garden gate.',
})

export const caseImageSrcset = (cover: string) =>
  `${cover.replace('.webp', '-640.webp')} 640w, ${cover.replace('.webp', '-960.webp')} 960w, ${cover} 1440w`

const diningRoom = '/assets/projects/art-concept/website-hero.webp'
const artConceptHero = {
  fit: 'contain',
  panoramaScale: 1.04,
  src: diningRoom,
  srcset: caseImageSrcset(diningRoom),
  width: 1440,
  height: 810,
  sliderAlt: {
    en: 'A dark stone dining table and cream chairs under a glass chandelier in an Art Concept interior',
    ru: 'Столовая Art Concept с тёмным каменным столом, светлыми креслами и стеклянной люстрой',
  },
} satisfies CatalogPreview

export const cases: Record<CaseId, CaseData> = {
  'art-concept': {
    title: 'Art Concept',
    chapters: [
      { id: 'studio-site', label: { ru: 'Сайт', en: 'Site' } },
      { id: 'details', label: { ru: 'Портфолио', en: 'Portfolio' } },
      { id: 'campaign-film', label: { ru: 'Ролик', en: 'Film' } },
    ],
    galleryCaption: {
      subject: { ru: 'Студия интерьеров', en: 'Interior design studio' },
      role: {
        ru: 'LA6 — концепция, дизайн и разработка сайта',
        en: 'Website concept, design and development by LA6',
      },
    },
    heroPreview: artConceptHero,
    url: 'https://artconcept21.ru/',
    category: { en: 'Interior studio website', ru: 'Сайт студии интерьеров' },
    contactLabel: { ru: 'Обсудить сайт', en: 'Discuss a website' },
    contactPrompt: {
      ru: 'Покажите пару работ для будущего сайта. На что клиенту стоит обратить внимание?',
      en: 'Share a couple of pieces for your site. What should clients notice first?',
    },
    lead: {
      en: 'We designed and built the studio’s website, with separate galleries for design proposals and completed interiors.',
      ru: 'Спроектировали и разработали сайт студии. В портфолио разделили визуализации и фотографии готовых интерьеров.',
    },
    coverAlt: {
      en: 'Art Concept cover concept: sculptural terracotta chair, stone and textured glass',
      ru: 'Концептуальная обложка Art Concept: терракотовое кресло, камень и фактурное стекло',
    },
    light: '#634126',
  },
  regionzhilstroy: {
    title: 'Регионжилстрой',
    chapters: [
      { id: 'details', label: { ru: 'Знак', en: 'Mark' } },
      { id: 'handover', label: { ru: 'Брендбук', en: 'Guidelines' } },
      { id: 'residences', label: { ru: 'Сайт', en: 'Website' } },
      { id: 'firebird', label: { ru: 'Жар-Птица', en: 'Firebird' } },
    ],
    film: {
      src: '/assets/projects/regionzhilstroy/firebird-2a.mp4',
      title: {
        ru: 'ЖК «Жар-Птица». От фасада к кухне квартиры 2А',
        en: 'Firebird. From the facade to the kitchen in 2A',
      },
    },
    galleryCaption: {
      subject: { ru: 'Жилая недвижимость', en: 'Residential development' },
      role: {
        ru: 'LA6 — айдентика, сайт и страницы ЖК',
        en: 'Identity, website and housing project pages by LA6',
      },
    },
    heroPreview: regionHero,
    category: { en: 'Rebrand · Websites', ru: 'Ребрендинг · Сайты' },
    contactLabel: { ru: 'Обсудить ребрендинг', en: 'Discuss a rebrand' },
    contactPrompt: {
      ru: 'Покажите, как бренд выглядит сейчас. Что хочется изменить, а что важно сохранить?',
      en: 'Show us your brand as it looks today. What should change and what should stay familiar?',
    },
    lead: {
      en: 'We refreshed the developer’s identity and wrote its brand guidelines. We redesigned and built the website with an apartment finder and dedicated pages for each development.',
      ru: 'Обновили фирменный стиль «Регионжилстроя» и собрали брендбук. Спроектировали и разработали сайт застройщика с подбором квартир и отдельными страницами жилых комплексов.',
    },
    coverAlt: {
      en: 'Regionzhilstroy cover concept: residential architecture in evening light',
      ru: 'Концептуальная обложка Регионжилстрой: жилая архитектура в вечернем свете',
    },
    light: '#263e60',
  },
  mospal: {
    title: 'Mospal × Tsvetvill',
    chapters: [
      { id: 'shops', label: { ru: 'Две витрины', en: 'Two shops' } },
      { id: 'details', label: { ru: 'AR-открытка', en: 'AR postcard' } },
      { id: 'ar-scene', label: { ru: '3D-сцена', en: '3D scene' } },
    ],
    galleryCaption: {
      subject: {
        ru: 'Два магазина · одна коллекция',
        en: 'Two shops · one collection',
      },
      role: {
        ru: 'LA6 создала сайт Mospal и 3D‑сцену для AR‑открытки в букете.',
        en: 'LA6 created the Mospal website and the 3D scene for its AR greeting card.',
      },
    },
    heroPreview: mospalHero,
    storefronts: ['https://mospal.ru/', 'https://tsvetvill.ru/'],
    film: {
      src: '/assets/projects/mospal/ar-scene.mp4',
      title: { ru: 'Mospal · Демонстрация AR-открытки', en: 'Mospal · AR postcard demo' },
    },
    visual: {
      cover: '/assets/projects/mospal/ar-postcard.webp',
      alt: {
        en: 'Two phones show the Mospal card with a QR code beneath a drawing of flowers and geese.',
        ru: 'На экранах телефонов открытка Mospal с цветами и гусями. Под рисунком расположен QR-код.',
      },
      caption: { en: 'A personal greeting', ru: 'AR-открытка' },
      description: {
        en: 'At checkout, Mospal customers can upload a photo or video and preview their greeting. The florist tucks a printed card with a QR code for that message into the bouquet.',
        ru: 'При оформлении заказа в Mospal можно прикрепить фото или видео и посмотреть, как будет выглядеть поздравление. К букету приложат печатную открытку с QR-кодом для этого заказа.',
      },
    },
    category: { en: 'Online shop · AR', ru: 'Интернет-магазин · AR' },
    contactLabel: { ru: 'Обсудить интернет-магазин', en: 'Discuss an online shop' },
    contactPrompt: {
      ru: 'Пришлите ссылку на каталог. Как покупатели выбирают товар и оформляют заказ?',
      en: 'Share your catalogue. How do customers choose a product and place an order?',
    },
    lead: {
      en: 'We built the Mospal flower shop and a 3D greeting for a card tucked into a bouquet. Mospal and Tsvetvill share a catalogue.',
      ru: 'Создали магазин Mospal и 3D-сцену для AR-открытки в букете. Каталог у Mospal и Tsvetvill общий.',
    },
    coverAlt: {
      en: 'Mospal cover concept: sculptural flowers against a burgundy background',
      ru: 'Концептуальная обложка Mospal: скульптурная цветочная композиция на бордовом фоне',
    },
    light: '#612435',
  },
  'porsche-718-spyder': {
    title: 'Porsche 718 Spyder',
    chapters: [
      { id: 'journey', label: { ru: 'Фильм', en: 'Film' } },
      { id: 'edit', label: { ru: 'Монтаж', en: 'Editing' } },
      { id: 'details', label: { ru: 'Первые этюды', en: 'Early studies' } },
    ],
    sliderPreview: {
      fit: 'contain',
      panoramaScale: 0.72,
      src: '/assets/projects/porsche-718-spyder/body-detail-960.webp',
      srcset:
        '/assets/projects/porsche-718-spyder/body-detail-640.webp 640w, /assets/projects/porsche-718-spyder/body-detail-960.webp 960w, /assets/projects/porsche-718-spyder/body-detail.webp 1440w',
      width: 1440,
      height: 810,
      sliderAlt: {
        ru: 'Свет проходит по серебристому кузову и двум обтекателям за сиденьями Porsche 718 Spyder.',
        en: 'Light traces the silver bodywork and the two fairings behind the seats of the Porsche 718 Spyder.',
      },
    },
    galleryCaption: {
      subject: { ru: 'Сам путь и есть мечта', en: 'The journey itself is the dream' },
      role: { ru: 'Независимый фильм LA6', en: 'An independent film by LA6' },
    },
    film: {
      src: '/assets/projects/porsche-718-spyder/night-study.mp4',
      title: { en: 'Night drive · motion study', ru: 'Ночной проезд · видеоэтюд' },
    },
    visual: {
      cover: '/assets/projects/porsche-718-spyder/body-detail.webp',
      alt: {
        en: 'Silver bodywork and twin streamliner humps: an independent CG concept',
        ru: 'Серебристый кузов и два обтекателя: независимый CG-концепт',
      },
      caption: { en: 'Light follows form.', ru: 'Свет следует форме.' },
      description: {
        en: 'In the studio we lit the twin fairings behind the seats. For Night Drive we lowered the camera almost to the road to catch the reflections of the streetlights on the black fenders.',
        ru: 'В студии мы подсветили два обтекателя за сиденьями. Для «Ночного проезда» опустили камеру почти до асфальта, чтобы поймать отражения фонарей на чёрных крыльях.',
      },
    },
    category: { en: 'Independent film · CG', ru: 'Независимый фильм · CG' },
    contactLabel: { ru: 'Обсудить CG-ролик', en: 'Discuss a CG film' },
    contactPrompt: {
      ru: 'Покажите продукт на фото. Что зритель должен заметить в ролике первым?',
      en: 'Send a photo of the product. What should viewers notice first in the film?',
    },
    lead: {
      en: 'We wrote the story, generated the shots with AI, edited the film and built the soundtrack from engine notes, gear shifts and wind.',
      ru: 'Придумали историю, сгенерировали планы с помощью ИИ и смонтировали фильм. Звуковую дорожку собрали из гула моторов, щелчков коробки передач и шума ветра.',
    },
    coverAlt: {
      en: 'Independent cover concept: silver Porsche 718 Spyder in a dark studio',
      ru: 'Независимая концептуальная обложка: серебристый Porsche 718 Spyder в тёмной студии',
    },
    light: '#45535a',
  },
  iserv: {
    title: 'ISERV',
    chapters: [
      { id: 'details', label: { ru: 'Айдентика', en: 'Identity' } },
      { id: 'lesson', label: { ru: 'Урок', en: 'Lesson' } },
      { id: 'school-site', label: { ru: 'Сайт', en: 'Website' } },
    ],
    galleryCaption: {
      subject: { ru: 'Образовательный проект', en: 'Education project' },
      role: { ru: 'LA6 — айдентика и сайт', en: 'Identity and website by LA6' },
    },
    catalogPreview: iservKeycap,
    url: 'https://iserv-edu.ru/',
    category: { en: 'Identity · Website', ru: 'Айдентика · Сайт' },
    contactLabel: { ru: 'Обсудить сайт школы', en: 'Discuss a school website' },
    contactPrompt: {
      ru: 'Пришлите программу курса. Как ученики выбирают занятия и записываются на них?',
      en: 'Send a course outline. How do students choose a class and sign up?',
    },
    lead: {
      en: 'We created the ISERV identity and website. Parents can watch a class and choose a course by age.',
      ru: 'Разработали айдентику и сайт школы ISERV. Родители могут посмотреть, как проходит урок, и выбрать курс по возрасту ребёнка.',
    },
    coverAlt: {
      en: 'ISERV cover concept: white dimensional typography on a cobalt modular grid',
      ru: 'Концептуальная обложка ISERV: белая объёмная типографика на синей модульной сетке',
    },
    light: '#173bb0',
  },
  'myata-platinum': {
    heroPreview: photoBanner('/assets/projects/myata-platinum/terrace-wide-', 1600, {
      ru: 'Девушка с зелёным напитком сидит на диване у окна террасы.',
      en: 'A woman with a green drink sits on a sofa by the terrace window.',
    }),
    title: 'Myata Platinum',
    chapters: [
      { id: 'details', label: { ru: 'Меню', en: 'Menu' } },
      { id: 'community', label: { ru: 'Соцсети', en: 'Social media' } },
    ],
    galleryCaption: {
      subject: { ru: 'Стол № 1', en: 'Table No. 1' },
      role: { ru: 'LA6 — меню для заказа по QR', en: 'QR ordering menu by LA6' },
    },
    sliderPreview: myataTable,
    catalogPreview: myataTable,
    url: 'https://mint21.ru/menu/',
    category: { en: 'Interactive menu', ru: 'Интерактивное меню' },
    contactLabel: { ru: 'Обсудить меню', en: 'Discuss a digital menu' },
    contactPrompt: {
      ru: 'Пришлите меню. Что гости смогут сделать, когда отсканируют QR-код?',
      en: 'Share your menu. What should guests be able to do once they scan the QR code?',
    },
    lead: {
      en: 'We built a web app for ordering from a table QR code and designed social media layouts.',
      ru: 'Разработали веб-приложение для заказа по QR-коду со стола и подготовили макеты для соцсетей.',
    },
    coverAlt: {
      en: 'Myata Platinum cover concept: emerald lounge with warm sculptural lighting',
      ru: 'Концептуальная обложка Myata Platinum: изумрудный лаунж с тёплым скульптурным светом',
    },
    light: '#234c39',
  },
  'itsalive-studio': {
    chapters: [
      { id: 'details', label: { ru: 'Галерея', en: 'Gallery' } },
      { id: 'characters', label: { ru: 'Персонажи', en: 'Characters' } },
    ],
    galleryCaption: {
      subject: { ru: 'Lemonroom · Портфолио', en: 'Lemonroom · Portfolio' },
      role: {
        ru: 'LA6 создала 3D-комнату с выбором персонажа',
        en: 'LA6 built the 3D room where you choose a character',
      },
    },
    sliderPreview: {
      fit: 'contain',
      panoramaScale: 0.7,
      src: '/assets/projects/itsalive-studio/cast-1280.webp',
      srcset:
        '/assets/projects/itsalive-studio/cast-1280.webp 1280w, /assets/projects/itsalive-studio/cast-2560.webp 2560w',
      width: 2560,
      height: 1100,
      sliderAlt: {
        ru: 'Три персонажа Lemonroom на подиумах в лиловой комнате',
        en: 'Three Lemonroom characters on podiums in a violet room',
      },
    },
    heroPreview: {
      src: '/assets/projects/itsalive-studio/interior/plum-day-960.webp',
      srcset:
        '/assets/projects/itsalive-studio/interior/plum-day-960.webp 960w, /assets/projects/itsalive-studio/interior/plum-day-1586.webp 1586w',
      width: 1586,
      height: 992,
    },
    title: "it'salive studio",
    url: 'https://lemonroom.ru/',
    category: { en: 'Creative studio', ru: 'Креативная студия' },
    contactLabel: { ru: 'Обсудить 3D-проект', en: 'Discuss a 3D project' },
    contactPrompt: {
      ru: 'Что посетитель сможет сделать в 3D-сцене? Опишите одно действие или пришлите эскиз.',
      en: 'What can visitors do in the 3D scene? Describe one interaction or send a sketch.',
    },
    lead: {
      en: 'We built the Lemonroom 3D gallery. Choose a character and the camera moves in as the animation starts.',
      ru: 'Собрали 3D-галерею Lemonroom. При выборе персонажа камера приближается и начинается анимация.',
    },
    coverAlt: {
      en: "it'salive studio cover concept: sculptural white lettering and a red loop on violet",
      ru: "Концептуальная обложка it'salive studio: белая объёмная типографика и красная петля на фиолетовом фоне",
    },
    light: '#5715a0',
  },
  'embroidered-map-chuvashia': {
    galleryCaption: {
      subject: { ru: 'Заставка AR-проекта', en: 'AR opening screen' },
      role: {
        ru: 'LA6 разрабатывает AR с распознаванием маркера',
        en: 'LA6 is developing marker-based AR',
      },
    },
    heroPreview: spiefMap,
    title: 'Вышитая карта Чувашии',
    chapters: [
      { id: 'try-ar', label: { ru: 'Запустить AR', en: 'Try AR' } },
      { id: 'details', label: { ru: 'Ролик', en: 'Film' } },
    ],
    category: { en: 'Marker-based AR · In progress', ru: 'Маркерная AR · В разработке' },
    contactLabel: { ru: 'Обсудить AR-проект', en: 'Discuss an AR project' },
    contactPrompt: {
      ru: 'На что человек наведёт камеру? Пришлите фото и опишите, что появится на экране.',
      en: 'What will people point their camera at? Send a photo and describe what will appear.',
    },
    lead: {
      en: 'We’re developing an AR experience for the embroidered map of Russia. Tap the Chuvash coat of arms to watch a film about the region.',
      ru: 'Разрабатываем AR-сцену для вышитой карты России. Нажатие на герб Чувашии открывает фильм о республике.',
    },
    coverAlt: {
      en: 'Embroidered Map of Chuvashia cover concept: geometric red and black embroidery on linen',
      ru: 'Концептуальная обложка «Вышитой карты Чувашии»: красно-чёрная геометрическая вышивка на льне',
    },
    light: '#6f211a',
  },
}

export const caseOrder = Object.keys(cases) as CaseId[]

export const caseThumbnail = (id: CaseId) => `/assets/projects/${id}/preview-160.webp`

export function caseCover(id: CaseId): CatalogPreview {
  const base = `/assets/projects/${id}/cover`
  return {
    src: base + '.webp',
    srcset: `${base}-320.webp 320w, ${caseImageSrcset(base + '.webp')}`,
    width: 1440,
    height: 810,
  }
}

export function caseHero(id: CaseId) {
  return cases[id].heroPreview ?? cases[id].catalogPreview ?? caseCover(id)
}
