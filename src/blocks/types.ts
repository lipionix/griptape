import type { Locale, MessageKey } from '../i18n'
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
