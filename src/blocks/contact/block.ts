import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'contact',
  titleKey: 'contact.title',
  navKey: 'contact.nav',
  component: Block,
  program: { noise: 0.9, scan: 0.08, level: 0.68, speed: 0.55, hand: 'lock' },
})
