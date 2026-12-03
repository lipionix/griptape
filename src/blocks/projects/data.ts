// Locale-independent facts + per-item text (L10n). Rules: docs/content.md.
import type { L10n } from '../../i18n/l10n'
import { defineItems, type Item } from '../types'

interface Entry extends Item {
  title: L10n
  text: L10n
  url?: string
}

export const items = defineItems<Entry>('projects', [
  {
    id: 'omarchy_word_capture',
    tone: 'signal',
    url: 'https://github.com/lipionix/omarchy-word-capture',
    title: {
      en: 'Omarchy Word Capture',
      kk: 'Omarchy Word Capture',
      ru: 'Omarchy Word Capture',
    },
    text: {
      en: 'A plugin for Omarchy, a Linux distribution, that lets you write a word down quickly.',
      kk: 'Omarchy (Linux дистрибутиві) үшін сөзді тез жазып алуға арналған плагин.',
      ru: 'Плагин для Omarchy, дистрибутива Linux, чтобы быстро записывать слова.',
    },
  },
])
