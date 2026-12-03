import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'books',
  titleKey: 'books.title',
  navKey: 'books.nav',
  component: Block,
  program: { noise: 0.28, scan: 0.05, level: 0.58, speed: 0.4, hand: 'page' },
})
