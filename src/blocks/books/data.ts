// Titles: official name per locale. Kazakh uses Russian where no Kazakh edition title was found.
import type { L10n } from '../../i18n/l10n'
import { defineItems, type MediaItem } from '../types'

const note = (en: string, kk: string, ru: string): L10n => ({ en, kk, ru })
const title = (en: string, kk: string, ru: string): L10n => ({ en, kk, ru })

export const items = defineItems<MediaItem>(
  'books',
  [
    {
      id: 'the_martian',
      title: title('The Martian', 'Марсианин', 'Марсианин'),
      year: 2011,
      creator: 'Andy Weir',
      note: note('The novel.', 'Роман.', 'Роман.'),
    },
    {
      id: 'arseniev',
      title: title('The Life of Arseniev', 'Жизнь Арсеньева', 'Жизнь Арсеньева'),
      year: 1930,
      creator: title('Ivan Bunin', 'Иван Бунин', 'Иван Бунин'),
    },
    {
      id: 'crime_and_punishment',
      title: title('Crime and Punishment', 'Қылмыс пен жаза', 'Преступление и наказание'),
      year: 1866,
      creator: title('Fyodor Dostoevsky', 'Фёдор Достоевский', 'Фёдор Достоевский'),
    },
    {
      id: 'karamazov',
      title: title('The Brothers Karamazov', 'Ағайынды Карамазовтар', 'Братья Карамазовы'),
      year: 1880,
      creator: title('Fyodor Dostoevsky', 'Фёдор Достоевский', 'Фёдор Достоевский'),
    },
    {
      id: 'the_idiot',
      title: title('The Idiot', 'Идиот', 'Идиот'),
      year: 1869,
      creator: title('Fyodor Dostoevsky', 'Фёдор Достоевский', 'Фёдор Достоевский'),
    },
    {
      id: 'chekhov_stories',
      title: title('Stories', 'Әңгімелер', 'Рассказы'),
      creator: title('Anton Chekhov', 'Антон Чехов', 'Антон Чехов'),
      note: note('He likes all of Chekhov.', 'Бүкіл Чехов ұнайды.', 'Нравится весь Чехов.'),
    },
    {
      id: 'the_long_walk',
      title: title('The Long Walk', 'Долгая прогулка', 'Долгая прогулка'),
      year: 1979,
      creator: 'Stephen King',
    },
  ],
  12,
)
