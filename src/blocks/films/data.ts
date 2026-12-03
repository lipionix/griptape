// Titles: official name per locale. Kazakh uses the Russian title where no Kazakh release title was found.
import amour from '../../assets/films/amour.jpg'
import iAmLegend from '../../assets/films/i-am-legend.jpg'
import theGrey from '../../assets/films/the-grey.jpg'
import theRevenant from '../../assets/films/the-revenant.jpg'
import type { L10n } from '../../i18n/l10n'
import { defineItems, type MediaItem } from '../types'

const note = (en: string, kk: string, ru: string): L10n => ({ en, kk, ru })
const title = (en: string, kk: string, ru: string): L10n => ({ en, kk, ru })

export const items = defineItems<MediaItem>(
  'films',
  [
    {
      id: 'i_am_legend',
      title: title('I Am Legend', 'Я — легенда', 'Я — легенда'),
      year: 2007,
      creator: 'Francis Lawrence',
      cover: iAmLegend,
      note: note(
        'He watched it many times as a child.',
        'Бала кезінде көп рет көрген.',
        'Много раз смотрел в детстве.',
      ),
    },
    {
      id: 'amour',
      title: title('Amour', 'Любовь', 'Любовь'),
      year: 2012,
      creator: 'Michael Haneke',
      cover: amour,
      note: note('Art.', 'Өнер.', 'Искусство.'),
    },
    {
      id: 'the_grey',
      title: title('The Grey', 'Схватка', 'Схватка'),
      year: 2011,
      creator: 'Joe Carnahan',
      cover: theGrey,
      note: note('Meaning.', 'Мәні.', 'Смысл.'),
    },
    {
      id: 'the_revenant',
      title: title('The Revenant', 'Выживший', 'Выживший'),
      year: 2015,
      creator: 'Alejandro G. Iñárritu',
      cover: theRevenant,
      note: note('Beautiful.', 'Әдемі.', 'Красиво.'),
    },
  ],
  12,
)
