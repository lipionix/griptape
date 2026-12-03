import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'hero',
  titleKey: 'hero.title',
  navKey: 'hero.nav',
  component: Block,
  ownHeading: true,
  effect: 'scramble',
  program: { noise: 0.75, scan: 0.12, level: 0.88, speed: 0.9, hand: 'lamp' },
})
