import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'education',
  titleKey: 'education.title',
  navKey: 'education.nav',
  component: Block,
  program: { noise: 0.45, scan: 0.55, level: 0.7, speed: 0.9 },
})
