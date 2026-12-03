import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'life',
  titleKey: 'life.title',
  navKey: 'life.nav',
  component: Block,
  program: { noise: 0.55, scan: 0.3, rings: 0.25, level: 0.68, speed: 0.85 },
})
