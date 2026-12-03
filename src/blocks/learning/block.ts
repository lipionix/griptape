import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'learning',
  titleKey: 'learning.title',
  navKey: 'learning.nav',
  component: Block,
  program: { noise: 0.6, scan: 0.2, rain: 0.35, level: 0.72, speed: 1 },
})
