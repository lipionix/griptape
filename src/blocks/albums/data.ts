// Locale-independent facts. Titles and artists as published. Rules: docs/content.md, docs/specs/media-3d.md.
import clouds from '../../assets/albums/clouds.jpg'
import countryCountry from '../../assets/albums/country-country.jpg'
import deathOfSlimShady from '../../assets/albums/death-of-slim-shady.jpg'
import everybody from '../../assets/albums/everybody.jpg'
import hope from '../../assets/albums/hope.jpg'
import musicToBeMurderedBy from '../../assets/albums/music-to-be-murdered-by.jpg'
import quit from '../../assets/albums/quit.jpg'
import theFallOff from '../../assets/albums/the-fall-off.jpg'
import theOffSeason from '../../assets/albums/the-off-season.jpg'
import ultra85 from '../../assets/albums/ultra-85.jpg'
import { defineItems, type MediaItem } from '../types'

export const items = defineItems<MediaItem>(
  'albums',
  [
    {
      id: 'music_to_be_murdered_by',
      title: 'Music to Be Murdered By',
      year: 2020,
      creator: 'Eminem',
      cover: musicToBeMurderedBy,
    },
    {
      id: 'death_of_slim_shady',
      title: 'The Death of Slim Shady (Coup de Grâce)',
      year: 2024,
      creator: 'Eminem',
      cover: deathOfSlimShady,
    },
    { id: 'the_fall_off', title: 'The Fall-Off', year: 2026, creator: 'J. Cole', cover: theFallOff },
    { id: 'the_off_season', title: 'The Off-Season', year: 2021, creator: 'J. Cole', cover: theOffSeason },
    { id: 'clouds', title: 'CLOUDS (THE MIXTAPE)', year: 2021, creator: 'NF', cover: clouds },
    { id: 'hope', title: 'HOPE', year: 2023, creator: 'NF', cover: hope },
    { id: 'everybody', title: 'Everybody', year: 2017, creator: 'Logic', cover: everybody },
    { id: 'ultra_85', title: 'Ultra 85', year: 2024, creator: 'Logic', cover: ultra85 },
    { id: 'country_country', title: 'COUNTRY! COUNTRY!', year: 2025, creator: 'HARDY', cover: countryCountry },
    { id: 'quit', title: 'Quit!!', year: 2024, creator: 'HARDY', cover: quit },
  ],
  12,
)
