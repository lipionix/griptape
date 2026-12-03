// Locale-independent facts + per-item text (L10n). Rules: docs/content.md.
import type { L10n } from '../../i18n/l10n'
import { defineItems, type Item } from '../types'

interface Entry extends Item {
  title: L10n
  text: L10n
  url?: string
}

export const items = defineItems<Entry>('contact', [
  {
    id: 'email',
    url: 'mailto:lipionix@gmail.com',
    title: { en: 'Email', kk: 'Пошта', ru: 'Почта' },
    text: { en: 'lipionix@gmail.com', kk: 'lipionix@gmail.com', ru: 'lipionix@gmail.com' },
  },
  {
    id: 'github',
    url: 'https://github.com/lipionix',
    title: { en: 'GitHub', kk: 'GitHub', ru: 'GitHub' },
    text: { en: 'github.com/lipionix', kk: 'github.com/lipionix', ru: 'github.com/lipionix' },
  },
  {
    id: 'telegram',
    url: 'https://t.me/lipionix',
    title: { en: 'Telegram', kk: 'Телеграм', ru: 'Телеграм' },
    text: { en: '@lipionix', kk: '@lipionix', ru: '@lipionix' },
  },
])
