import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'albums',
  titleKey: 'albums.title',
  navKey: 'albums.nav',
  component: Block,
  program: { noise: 0.16, rings: 0.95, level: 0.72, speed: 1, hand: 'groove' },
})
