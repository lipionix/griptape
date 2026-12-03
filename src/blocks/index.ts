// Ordered block registry. Position = channel number (CH-01, CH-02, ...). One line per block.

import albums from './albums/block'
import books from './books/block'
import contact from './contact/block'
import education from './education/block'
import films from './films/block'
import future from './future/block'
import hero from './hero/block'
import learning from './learning/block'
import life from './life/block'
import projects from './projects/block'
import type { BlockDef } from './types'

export const blocks: BlockDef[] = [hero, education, learning, life, albums, films, books, projects, future, contact]
