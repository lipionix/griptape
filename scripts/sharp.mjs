// sharp ships with Astro (image service); resolve it through astro so we add no dependency (D-36).
import { createRequire } from 'node:module'

const fromAstro = createRequire(createRequire(import.meta.url).resolve('astro/package.json'))
export const sharp = fromAstro('sharp')
