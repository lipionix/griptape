import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'films',
  titleKey: 'films.title',
  navKey: 'films.nav',
  component: Block,
  program: { noise: 0.4, scan: 0.7, level: 0.74, speed: 0.85, hand: 'head' },
})
