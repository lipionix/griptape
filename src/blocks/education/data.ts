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
    id: 'previous_school',
    title: {
      en: 'TODO(owner): previous school',
      kk: 'TODO(owner): previous school',
      ru: 'TODO(owner): previous school',
    },
    text: {
      en: 'TODO(owner): name, city, years',
      kk: 'TODO(owner): name, city, years',
      ru: 'TODO(owner): name, city, years',
    },
  },
])
