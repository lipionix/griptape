import { defineBlock } from '../types'
import Block from './Block.astro'

export default defineBlock({
  id: 'contact',
  titleKey: 'contact.title',
  navKey: 'contact.nav',
  component: Block,
  program: { noise: 0.3, scan: 0.2, level: 0.7, speed: 0.8 },
})
