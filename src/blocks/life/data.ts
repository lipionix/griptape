// Locale-independent facts + per-item text (L10n). Rules: docs/content.md.
import type { L10n } from '../../i18n/l10n'
import { defineItems, type Item } from '../types'

interface Entry extends Item {
  title: L10n
  text: L10n
}

export const items = defineItems<Entry>('life', [
  {
    id: 'sciences',
    title: {
      en: 'Biology, neuroscience, psychology',
      kk: 'Биология, нейроғылым, психология',
      ru: 'Биология, нейронаука, психология',
    },
    text: {
      en: 'Curious about how the brain, body and mind actually work under the\u00A0hood.',
      kk: 'Ми, дене және психиканың іштен қалай жұмыс істейтіні қызықтырады.',
      ru: 'Интересно, как на самом деле устроены мозг, тело и психика изнутри.',
    },
  },
  {
    id: 'spanish',
    title: { en: 'Spanish', kk: 'Испан тілі', ru: 'Испанский' },
    text: {
      en: 'Picking up Spanish bit\u00A0by\u00A0bit at\u00A0an\u00A0unhurried pace.',
      kk: 'Испан тілін асықпай, біртіндеп үйреніп жүр.',
      ru: 'Понемногу и без спешки учит испанский язык.',
    },
  },
  {
    id: 'anki',
    title: { en: 'Anki', kk: 'Anki', ru: 'Anki' },
    text: {
      en: 'Likes collecting new words and\u00A0reviewing them with spaced repetition in Anki.',
      kk: 'Жаңа сөздерді жинап, Anki-де аралық қайталау арқылы есте сақтағанды ұнатады.',
      ru: 'Любит собирать новые слова и\u00A0закреплять их интервальным повторением в Anki.',
    },
  },
])
