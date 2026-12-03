// Locale-independent facts. Titles and artists as published. Rules: docs/content.md, docs/specs/media-3d.md.
import { defineItems, type MediaItem } from '../types'

export const items = defineItems<MediaItem>(
  'albums',
  [
    { id: 'music_to_be_murdered_by', title: 'Music to Be Murdered By', year: 2020, creator: 'Eminem' },
    {
      id: 'death_of_slim_shady',
      title: 'The Death of Slim Shady (Coup de Grâce)',
      year: 2024,
      creator: 'Eminem',
    },
    { id: 'the_fall_off', title: 'The Fall-Off', year: 2026, creator: 'J. Cole' },
    { id: 'the_off_season', title: 'The Off-Season', year: 2021, creator: 'J. Cole' },
    { id: 'clouds', title: 'CLOUDS (THE MIXTAPE)', year: 2021, creator: 'NF' },
    { id: 'hope', title: 'HOPE', year: 2023, creator: 'NF' },
    { id: 'everybody', title: 'Everybody', year: 2017, creator: 'Logic' },
    { id: 'ultra_85', title: 'Ultra 85', year: 2024, creator: 'Logic' },
    { id: 'country_country', title: 'COUNTRY! COUNTRY!', year: 2025, creator: 'HARDY' },
    { id: 'quit', title: 'Quit!!', year: 2024, creator: 'HARDY' },
  ],
  12,
)
