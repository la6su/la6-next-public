export const words = [
  { id: 'wave', ru: 'Волна', en: 'Wave' },
  { id: 'swarm', ru: 'Рой', en: 'Swarm' },
  { id: 'echo', ru: 'Эхо', en: 'Echo' },
] as const

export type Word = (typeof words)[number]
