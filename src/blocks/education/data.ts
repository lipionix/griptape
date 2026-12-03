// Locale-independent facts + per-item text (L10n). Rules: docs/content.md.
import kbtuFacade from '../../assets/education/kbtu-facade.png'
import type { L10n } from '../../i18n/l10n'
import { defineItems, type Item, type Photo } from '../types'

interface Entry extends Item {
  title: L10n
  text: L10n
  photo?: Photo
}

export const items = defineItems<Entry>('education', [
  {
    id: 'kbtu',
    tone: 'signal',
    title: { en: 'KBTU', kk: 'ҚБТУ', ru: 'КБТУ' },
    text: {
      en: "Bachelor's in Computer Engineering and Software. Admitted in\u00A0the\u00A02024–2025 academic year.",
      kk: 'Бакалавриат, «Есептеу техникасы және бағдарламалық қамтамасыз ету». Түскен оқу жылы: 2024–2025.',
      ru: 'Бакалавриат, «Вычислительная техника и\u00A0программное обеспечение». Год поступления: 2024–2025.',
    },
    photo: {
      src: kbtuFacade,
      alt: {
        en: 'Main colonnade facade of the KBTU building in Almaty',
        kk: 'Алматыдағы ҚБТУ ғимаратының басты қасбеті',
        ru: 'Главный фасад здания КБТУ с колоннами в Алматы',
      },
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
