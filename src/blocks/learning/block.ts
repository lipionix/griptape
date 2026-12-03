import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'learning',
  titleKey: 'learning.title',
  navKey: 'learning.nav',
  component: Block,
  program: { noise: 0.2, rain: 0.9, level: 0.74, speed: 1, hand: 'tune' },
})
