import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'life',
  titleKey: 'life.title',
  navKey: 'life.nav',
  component: Block,
  program: { noise: 0.18, rings: 0.85, level: 0.7, speed: 0.8, hand: 'radar' },
})
