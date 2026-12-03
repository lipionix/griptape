import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'projects',
  titleKey: 'projects.title',
  navKey: 'projects.nav',
  component: Block,
  program: { noise: 0.5, scan: 0.4, level: 0.8, speed: 1.05 },
})
