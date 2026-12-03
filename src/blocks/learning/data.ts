// Locale-independent facts + per-item text (L10n). Rules: docs/content.md.
import type { L10n } from '../../i18n/l10n'
import { defineItems, type Item } from '../types'

interface Entry extends Item {
  title: L10n
  text: L10n
}

export const items = defineItems<Entry>('learning', [
  {
    id: 'devops',
    title: { en: 'DevOps', kk: 'DevOps', ru: 'DevOps' },
    text: {
      en: 'The work of building and running systems.',
      kk: 'Жүйелерді жинап, жұмыс істетіп ұстау.',
      ru: 'Как системы собирают и держат в работе.',
    },
  },
  {
    id: 'sre',
    title: { en: 'SRE', kk: 'SRE', ru: 'SRE' },
    text: {
      en: 'The work of keeping systems reliable.',
      kk: 'Жүйелердің сенімді болып қалуы.',
      ru: 'Как системы остаются надёжными.',
    },
  },
  {
    id: 'platform',
    title: { en: 'Platform engineering', kk: 'Платформа инженериясы', ru: 'Инженерия платформ' },
    text: {
      en: 'The work of making a platform other people build on.',
      kk: 'Қалғаны соның үстінде жүретін платформаны құру.',
      ru: 'Как устроена платформа, на которой работает остальное.',
    },
  },
  {
    id: 'cloud',
    title: { en: 'Cloud engineering', kk: 'Бұлттық инженерия', ru: 'Облачная инженерия' },
    text: {
      en: 'The work of running systems in the cloud.',
      kk: 'Жүйелердің бұлтта жұмыс істеуі.',
      ru: 'Как системы работают в облаке.',
    },
  },
  {
    id: 'sysadmin',
    title: { en: 'System administration', kk: 'Жүйелік әкімшілендіру', ru: 'Системное администрирование' },
    text: {
      en: 'The work of administering Linux systems.',
      kk: 'Linux жүйелерін әкімшілендіру.',
      ru: 'Как администрируют системы на Linux.',
    },
  },
])
