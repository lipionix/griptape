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
      en: 'He likes these and reads them on the side.',
      kk: 'Бұларды ұнатады және оқумен қатар аздап оқиды.',
      ru: 'Любит это и читает понемногу, рядом с учёбой.',
    },
  },
  {
    id: 'spanish',
    title: { en: 'Spanish', kk: 'Испан тілі', ru: 'Испанский' },
    text: {
      en: 'He is learning a little Spanish.',
      kk: 'Испан тілін аздап үйреніп жүр.',
      ru: 'Понемногу учит испанский.',
    },
  },
  {
    id: 'anki',
    title: { en: 'Anki', kk: 'Anki', ru: 'Anki' },
    text: {
      en: 'He likes learning words and keeping them in Anki.',
      kk: 'Сөздерді Anki-де үйреніп, есте сақтағанды ұнатады.',
      ru: 'Любит учить и запоминать слова в Anki.',
    },
  },
])
