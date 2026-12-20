export const studioEmail = 'studio@example.org'

export const studioProfiles = {
  telegram: 'https://t.me/',
  github: 'https://github.com/la6su',
}

export const contactPageCopy = {
  en: {
    title: 'Contact — LA6',
    heading: ['Have a', 'project?'] as const,
    lead: 'What are you building, and when do you need it? If it’s already online, send us a link.',
    mailto: `mailto:${studioEmail}?subject=Start%20a%20project`,
    location: 'Online',
    remote: 'Working remotely',
    telegram: 'Message on Telegram',
    copyEmail: 'Copy email address',
    copied: 'Email address copied',
    manual: 'Copy the selected address',
  },
  ru: {
    title: 'Контакты — LA6',
    heading: ['Обсудим', 'проект?'] as const,
    lead: 'Расскажите о задаче и сроках. Если проект уже запущен, пришлите ссылку.',
    mailto: `mailto:${studioEmail}?subject=${encodeURIComponent('Обсудить проект')}`,
    location: 'Онлайн',
    remote: 'Работаем удалённо',
    telegram: 'Написать в Telegram',
    copyEmail: 'Скопировать адрес',
    copied: 'Адрес скопирован',
    manual: 'Скопируйте выделенный адрес',
  },
}
