// Locale-independent facts + per-item text (L10n). Rules: docs/content.md.
import type { L10n } from '../../i18n/l10n'
import { defineItems, type Item } from '../types'

interface Entry extends Item {
  title: L10n
}

export const items = defineItems<Entry>('learning', [
  {
    id: 'devops',
    title: { en: 'DevOps', kk: 'DevOps', ru: 'DevOps' },
  },
  {
    id: 'sre',
    title: { en: 'SRE', kk: 'SRE', ru: 'SRE' },
  },
  {
    id: 'platform',
    title: { en: 'Platform engineering', kk: 'Платформа инженериясы', ru: 'Инженерия платформ' },
  },
  {
    id: 'cloud',
    title: { en: 'Cloud engineering', kk: 'Бұлттық инженерия', ru: 'Облачная инженерия' },
  },
  {
    id: 'sysadmin',
    title: { en: 'System administration', kk: 'Жүйелік әкімшілендіру', ru: 'Системное администрирование' },
  },
])
