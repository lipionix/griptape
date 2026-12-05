// Titles: official name per locale. Kazakh uses the Russian title where no Kazakh release title was found.
import amour from '../../assets/films/amour.jpg'
import iAmLegend from '../../assets/films/i-am-legend.jpg'
import theGrey from '../../assets/films/the-grey.jpg'
import theRevenant from '../../assets/films/the-revenant.jpg'
import type { L10n } from '../../i18n/l10n'
import { defineItems, type MediaItem } from '../types'

const l10n = (en: string, kk: string, ru: string): L10n => ({ en, kk, ru })

export const items = defineItems<MediaItem>(
  'films',
  [
    {
      id: 'i_am_legend',
      title: l10n('I Am Legend', 'Я — легенда', 'Я — легенда'),
      year: 2007,
      creator: l10n('Francis Lawrence', 'Фрэнсис Лоуренс', 'Фрэнсис Лоуренс'),
      cover: iAmLegend,
      note: l10n(
        'He watched it many times as a child.',
        'Бала кезінде көп рет көрген.',
        'Много раз смотрел в детстве.',
      ),
    },
    {
      id: 'amour',
      title: l10n('Amour', 'Любовь', 'Любовь'),
      year: 2012,
      creator: l10n('Michael Haneke', 'Михаэль Ханеке', 'Михаэль Ханеке'),
      cover: amour,
      note: l10n('Art.', 'Өнер.', 'Искусство.'),
    },
    {
      id: 'the_grey',
      title: l10n('The Grey', 'Схватка', 'Схватка'),
      year: 2011,
      creator: l10n('Joe Carnahan', 'Джо Карнахан', 'Джо Карнахан'),
      cover: theGrey,
      note: l10n('Meaning.', 'Мәні.', 'Смысл.'),
    },
    {
      id: 'the_revenant',
      title: l10n('The Revenant', 'Выживший', 'Выживший'),
      year: 2015,
      creator: l10n('Alejandro G. Iñárritu', 'Алехандро Г. Иньярриту', 'Алехандро Г. Иньярриту'),
      cover: theRevenant,
      note: l10n('Beautiful.', 'Әдемі.', 'Красиво.'),
    },
  ],
  12,
)
