import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'albums',
  titleKey: 'albums.title',
  navKey: 'albums.nav',
  component: Block,
  program: { noise: 0.48, scan: 0.35, rings: 0.2, level: 0.7, speed: 0.9 },
})
