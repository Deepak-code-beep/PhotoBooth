import type { BorderDefinition } from '../types';

/**
 * The frame catalogue. To swap in the event's licensed artwork, drop a
 * 1800 x 1200 transparent PNG (or SVG) into frontend/public/borders/ using the
 * same file name, or edit `src` below. No React code needs to change.
 *
 * Artwork rules that keep faces clear:
 *   - keep the middle 60% of the frame transparent
 *   - put titles and logos in the top and bottom bands only
 */
export const BORDERS: BorderDefinition[] = [
  {
    id: 'doom',
    name: 'DOOM',
    description: 'Dark metallic multiverse',
    src: 'borders/doom.svg',
    accent: '#3ad07a'
  },
  {
    id: 'multiverse',
    name: 'MULTIVERSE',
    description: 'Fractured realities',
    src: 'borders/multiverse.svg',
    accent: '#a56bff'
  },
  {
    id: 'assemble',
    name: 'ASSEMBLE',
    description: 'Team up for the shot',
    src: 'borders/assemble.svg',
    accent: '#e23b3b'
  },
  {
    id: 'cosmic',
    name: 'COSMIC',
    description: 'Deep space and starlight',
    src: 'borders/cosmic.svg',
    accent: '#4cc9f0'
  },
  {
    id: 'arc-energy',
    name: 'ARC ENERGY',
    description: 'Reactor blue circuitry',
    src: 'borders/arc-energy.svg',
    accent: '#5ad8ff'
  },
  {
    id: 'thunder',
    name: 'THUNDER',
    description: 'Storm-forged lightning',
    src: 'borders/thunder.svg',
    accent: '#ffd166'
  },
  {
    id: 'hero',
    name: 'HERO',
    description: 'Bold comic panel',
    src: 'borders/hero.svg',
    accent: '#ff7b3d'
  },
  {
    id: 'event-exclusive',
    name: 'EVENT EXCLUSIVE',
    description: 'Gold commemorative frame',
    src: 'borders/event-exclusive.svg',
    accent: '#c8a24a'
  }
];

export const DEFAULT_BORDER_ID = BORDERS[0].id;

export function findBorder(id: string): BorderDefinition {
  return BORDERS.find((border) => border.id === id) ?? BORDERS[0];
}
