import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'books',
  titleKey: 'books.title',
  navKey: 'books.nav',
  component: Block,
  program: { noise: 0.4, scan: 0.25, level: 0.66, speed: 0.8 },
})
