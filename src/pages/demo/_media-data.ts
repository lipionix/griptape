// Dev-only demo data for the media shelf (M-01/M-02). Clearly fake: never real facts about the owner.
// Remove with the whole src/pages/demo/ folder.
import type { MediaItem } from '../../blocks/types'
import { defineItems } from '../../blocks/types'
import type { L10n } from '../../i18n/l10n'

const note: L10n = {
  en: 'Sample note for the demo.',
  kk: 'Демоға арналған үлгі жазба.',
  ru: 'Пример заметки для демо.',
}
const make = (prefix: string, creator: string, n: number): MediaItem[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `${prefix.toLowerCase()}_${i + 1}`,
    title: `SAMPLE ${prefix} ${String(i + 1).padStart(2, '0')}`,
    year: 2000 + i,
    creator,
    ...(i === 0 ? { note } : {}),
    ...(i === 1 ? { tone: 'signal' as const } : {}),
  }))

export const title: L10n = {
  en: 'Media shelf demo (dev only)',
  kk: 'Медиа сөре демосы (тек әзірлеу)',
  ru: 'Демо медиаполки (только dev)',
}
export const shelves = [
  {
    id: 'demo_vhs',
    kind: 'vhs',
    label: { en: 'Sample tapes', kk: 'Үлгі кассеталар', ru: 'Пример кассет' },
    items: defineItems('demo_vhs', make('TAPE', 'SAMPLE DIRECTOR', 4), 8),
  },
  {
    id: 'demo_vinyl',
    kind: 'vinyl',
    label: { en: 'Sample records', kk: 'Үлгі пластинкалар', ru: 'Пример пластинок' },
    items: defineItems('demo_vinyl', make('RECORD', 'SAMPLE ARTIST', 4), 8),
  },
  {
    id: 'demo_book',
    kind: 'book',
    label: { en: 'Sample books', kk: 'Үлгі кітаптар', ru: 'Пример книг' },
    items: defineItems('demo_book', make('BOOK', 'SAMPLE AUTHOR', 4), 8),
  },
] as const satisfies readonly { id: string; kind: 'vhs' | 'vinyl' | 'book'; label: L10n; items: MediaItem[] }[]
