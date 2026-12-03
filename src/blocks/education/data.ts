// Locale-independent facts + per-item text (L10n). Rules: docs/content.md.
import type { L10n } from '../../i18n/l10n'
import { defineItems, type Item } from '../types'

interface Entry extends Item {
  title: L10n
  text: L10n
}

export const items = defineItems<Entry>('education', [
  {
    id: 'kbtu',
    tone: 'signal',
    title: { en: 'KBTU', kk: 'ҚБТУ', ru: 'КБТУ' },
    text: {
      en: "Bachelor's in Computer Engineering and Software. Admitted in the 2024–2025 academic year.",
      kk: 'Бакалавриат, «Есептеу техникасы және бағдарламалық қамтамасыз ету». Түскен оқу жылы: 2024–2025.',
      ru: 'Бакалавриат, «Вычислительная техника и программное обеспечение». Год поступления: 2024–2025.',
    },
  },
  {
    id: 'school_121',
    title: {
      en: 'Communal state institution "General education school No. 121"',
      kk: '«№121 жалпы білім беретін мектеп» КММ',
      ru: 'КГУ «Общеобразовательная школа № 121»',
    },
    text: {
      en: 'Almaty. 11 grades, 2013–2024, then straight to KBTU.',
      kk: 'Алматы. 11 сынып, 2013–2024, содан кейін бірден ҚБТУ.',
      ru: 'Алматы. 11 классов, 2013–2024, затем сразу в КБТУ.',
    },
  },
])
