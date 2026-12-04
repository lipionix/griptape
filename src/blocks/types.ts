import type { Locale, MessageKey } from '../i18n'
import type { L10n } from '../i18n/l10n'
import type { FieldProgram } from '../lib/program'

export interface BlockProps {
  locale: Locale
}

export interface BlockDef {
  /** Stable anchor (#id) and folder name. Never rename after release. */
  id: string
  /** h2 title (or HUD title when ownHeading). */
  titleKey: MessageKey
  /** Short nav/HUD label. */
  navKey: MessageKey
  /** The block body. Text only via t(). */
  component: (props: BlockProps) => unknown
  /** Field look while this block is on screen. */
  program?: FieldProgram
  /** Name of a folder in src/effects/ to lazy-load for this block. */
  effect?: string
  /** true = the block renders its own h1/h2 (hero); Channel then shows the title only in the HUD. */
  ownHeading?: boolean
}

/** Identity helper that gives type-checking for block.ts files. */
export const defineBlock = (def: BlockDef): BlockDef => def

/** @public Label colour for list items (stickers, tags). Tokens only; `signal` at most once per list. */
export type Tone = 'ink' | 'signal' | 'phos'

/** @public Minimum shape of a list item in src/blocks/<id>/data.ts. Extend it per block. */
export interface Item {
  /** snake_case, unique in the list, stable (used for anchors and keys). */
  id: string
  tone?: Tone
}

/** @public Media shelf object kind (docs/specs/media-3d.md). */
export type MediaKind = 'vhs' | 'vinyl' | 'book'

/** @public One literary quote shown inside an opened 3D book. */
export interface BookQuote {
  text: L10n
  source: L10n
}

/** @public One film / album / book on a media shelf. Use `defineItems<MediaItem>(id, [...], 12)`. */
export interface MediaItem extends Item {
  /**
   * Albums: as published, one string.
   * Films and books: official title per locale (`L10n`). English transliterates when no
   * official English title exists. Kazakh uses the Russian title when no official Kazakh title exists.
   */
  title: string | L10n
  /**
   * Publication year. Omit only when the owner named a body of work, not one edition.
   */
  year?: number
  /** Director / artist / author (string or L10n when Latin/Cyrillic spelling differs). */
  creator: string | L10n
  /** Optional owner note, all 3 locales. */
  note?: L10n
  /** Optional cover/poster image from src/assets/<block>/ rendered on 3D & fallback cards. */
  cover?: import('astro').ImageMetadata
  /** Approximate page count for books (drives 3D spine thickness). */
  pages?: number
  /** Literary quotes displayed inside the opened book spread. */
  quotes?: BookQuote[]
  /** Optional featured 8-bit track title (albums shelf turntable player). */
  track?: string
}

const URL_OK = /^(https:\/\/|mailto:|TODO\(owner\))/

/**
 * @public
 * Validates a block's item list when the site builds (a mistake fails `pnpm verify`):
 * snake_case unique ids, at most `max` items, at most one `signal` tone, `url`/`href` fields are https:, mailto: or TODO(owner).
 */
export function defineItems<T extends Item>(block: string, items: T[], max = 12): T[] {
  const fail = (msg: string) => {
    throw new Error(`${block}/data.ts: ${msg}`)
  }
  if (items.length > max) fail(`${items.length} items > max ${max}`)
  const seen = new Set<string>()
  for (const item of items) {
    if (!/^[a-z][a-z0-9_]*$/.test(item.id)) fail(`id "${item.id}" must be snake_case`)
    if (seen.has(item.id)) fail(`duplicate id "${item.id}"`)
    seen.add(item.id)
    for (const [key, value] of Object.entries(item))
      if ((key === 'url' || key === 'href') && typeof value === 'string' && !URL_OK.test(value))
        fail(`${item.id}.${key} "${value}" must start with https://, mailto: or TODO(owner)`)
  }
  if (items.filter((i) => i.tone === 'signal').length > 1) fail('more than one item with tone "signal"')
  return items
}

/** @public A photo from src/assets/<block>/ (add with `pnpm media:add`); render with Figure. */
export interface Photo {
  src: import('astro').ImageMetadata
  /** What the photo shows, all 3 locales (not "image of"). */
  alt: L10n
}
