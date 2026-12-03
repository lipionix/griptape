import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'education',
  titleKey: 'education.title',
  navKey: 'education.nav',
  component: Block,
  program: { noise: 0.22, scan: 0.08, level: 0.66, speed: 0.45, hand: 'ruler' },
})
