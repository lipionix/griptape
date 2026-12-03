import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'projects',
  titleKey: 'projects.title',
  navKey: 'projects.nav',
  component: Block,
  program: { noise: 0.72, scan: 0.12, level: 0.8, speed: 0.85, hand: 'lens' },
})
