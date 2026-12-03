import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'future',
  titleKey: 'future.title',
  navKey: 'future.nav',
  component: Block,
  effect: 'viking',
  program: { noise: 0.1, rings: 0.45, level: 0.4, speed: 0.22, hand: 'weather' },
})
