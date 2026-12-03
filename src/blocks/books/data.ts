// Locale-independent facts. Original titles, not translations. Chekhov has no single edition year.
import type { L10n } from '../../i18n/l10n'
import { defineItems, type MediaItem } from '../types'

const note = (en: string, kk: string, ru: string): L10n => ({ en, kk, ru })

export const items = defineItems<MediaItem>(
  'books',
  [
    {
      id: 'the_martian',
      title: 'The Martian',
      year: 2011,
      creator: 'Andy Weir',
      note: note('The novel.', 'Роман.', 'Роман.'),
    },
    { id: 'arseniev', title: 'Жизнь Арсеньева', year: 1930, creator: 'Иван Бунин' },
    {
      id: 'crime_and_punishment',
      title: 'Преступление и наказание',
      year: 1866,
      creator: 'Фёдор Достоевский',
    },
    {
      id: 'karamazov',
      title: 'Братья Карамазовы',
      year: 1880,
      creator: 'Фёдор Достоевский',
    },
    { id: 'the_idiot', title: 'Идиот', year: 1869, creator: 'Фёдор Достоевский' },
    {
      id: 'chekhov_stories',
      title: 'Рассказы',
      creator: 'Антон Чехов',
      note: note('He likes all of Chekhov.', 'Бүкіл Чехов ұнайды.', 'Нравится весь Чехов.'),
    },
    { id: 'the_long_walk', title: 'The Long Walk', year: 1979, creator: 'Stephen King' },
  ],
  12,
)
