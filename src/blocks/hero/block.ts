import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'hero',
  titleKey: 'hero.title',
  navKey: 'hero.nav',
  component: Block,
  ownHeading: true,
  effect: 'scramble',
  program: { noise: 0.8, scan: 0.35, level: 0.85 },
})
