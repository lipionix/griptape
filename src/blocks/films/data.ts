// Locale-independent facts. Titles as first published; notes are his words. No posters.
import type { L10n } from '../../i18n/l10n'
import { defineItems, type MediaItem } from '../types'

const note = (en: string, kk: string, ru: string): L10n => ({ en, kk, ru })

export const items = defineItems<MediaItem>(
  'films',
  [
    {
      id: 'i_am_legend',
      title: 'I Am Legend',
      year: 2007,
      creator: 'Francis Lawrence',
      note: note(
        'He watched it many times as a child.',
        'Бала кезінде көп рет көрген.',
        'Много раз смотрел в детстве.',
      ),
    },
    {
      id: 'amour',
      title: 'Amour',
      year: 2012,
      creator: 'Michael Haneke',
      note: note('Art.', 'Өнер.', 'Искусство.'),
    },
    {
      id: 'the_grey',
      title: 'The Grey',
      year: 2011,
      creator: 'Joe Carnahan',
      note: note('Meaning.', 'Мәні.', 'Смысл.'),
    },
    {
      id: 'the_revenant',
      title: 'The Revenant',
      year: 2015,
      creator: 'Alejandro G. Iñárritu',
      note: note('Beautiful.', 'Әдемі.', 'Красиво.'),
    },
  ],
  12,
)
