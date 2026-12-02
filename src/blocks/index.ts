// Ordered block registry. Position = channel number (CH-01, CH-02, ...). One line per block.
import type { BlockDef } from './types'
import hero from './hero/block'

export const blocks: BlockDef[] = [
  hero,
]
