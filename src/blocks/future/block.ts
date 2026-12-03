import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'future',
  titleKey: 'future.title',
  navKey: 'future.nav',
  component: Block,
  program: { noise: 0.35, scan: 0.15, level: 0.62, speed: 0.75 },
})
