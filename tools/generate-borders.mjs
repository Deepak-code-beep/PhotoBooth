/**
 * Generates the placeholder frame artwork in frontend/public/borders.
 *
 *   node tools/generate-borders.mjs
 *
 * The output is original geometric artwork sized 1800 x 1200 (a 6x4in photo at
 * 300 DPI) with the middle of the frame left transparent so faces are never
 * covered. Replace the files with the event's licensed artwork at the same size
 * and file names — no application code needs to change.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, '..', 'frontend', 'public', 'borders');
const W = 1800;
const H = 1200;

/** @type {Array<{file:string,title:string,tagline:string,c1:string,c2:string,motif:string}>} */
const FRAMES = [
  { file: 'doom', title: 'DOOM', tagline: 'DARK METALLIC MULTIVERSE', c1: '#3ad07a', c2: '#0b3b26', motif: 'rift' },
  { file: 'multiverse', title: 'MULTIVERSE', tagline: 'FRACTURED REALITIES', c1: '#a56bff', c2: '#2a1350', motif: 'rings' },
  { file: 'assemble', title: 'ASSEMBLE', tagline: 'TEAM UP', c1: '#e23b3b', c2: '#4a0f14', motif: 'chevrons' },
  { file: 'cosmic', title: 'COSMIC', tagline: 'DEEP SPACE', c1: '#4cc9f0', c2: '#08243d', motif: 'stars' },
  { file: 'arc-energy', title: 'ARC ENERGY', tagline: 'REACTOR ONLINE', c1: '#5ad8ff', c2: '#062b3a', motif: 'circuit' },
  { file: 'thunder', title: 'THUNDER', tagline: 'STORM FORGED', c1: '#ffd166', c2: '#3a2a05', motif: 'bolts' },
  { file: 'hero', title: 'HERO', tagline: 'MAIN CHARACTER ENERGY', c1: '#ff7b3d', c2: '#3d1405', motif: 'halftone' },
  { file: 'event-exclusive', title: 'EVENT EXCLUSIVE', tagline: 'LIMITED EDITION', c1: '#c8a24a', c2: '#2c2207', motif: 'deco' }
];

function motifMarkup(motif, c1) {
  switch (motif) {
    case 'rift':
      return `
  <path d="M0 0 L250 0 L120 190 L0 150 Z" fill="url(#g1)" opacity="0.55"/>
  <path d="M${W} ${H} L${W - 250} ${H} L${W - 120} ${H - 190} L${W} ${H - 150} Z" fill="url(#g1)" opacity="0.55"/>
  <path d="M60 300 L150 430 L60 560" fill="none" stroke="${c1}" stroke-width="5" opacity="0.6"/>
  <path d="M${W - 60} 300 L${W - 150} 430 L${W - 60} 560" fill="none" stroke="${c1}" stroke-width="5" opacity="0.6"/>`;
    case 'rings':
      return `
  <circle cx="150" cy="600" r="108" fill="none" stroke="${c1}" stroke-width="4" opacity="0.5"/>
  <circle cx="150" cy="600" r="66" fill="none" stroke="${c1}" stroke-width="2" opacity="0.35"/>
  <circle cx="${W - 150}" cy="600" r="108" fill="none" stroke="${c1}" stroke-width="4" opacity="0.5"/>
  <circle cx="${W - 150}" cy="600" r="66" fill="none" stroke="${c1}" stroke-width="2" opacity="0.35"/>
  <circle cx="900" cy="96" r="150" fill="none" stroke="${c1}" stroke-width="2" opacity="0.25"/>`;
    case 'chevrons':
      return Array.from({ length: 7 }, (_, i) => {
        const y = 250 + i * 110;
        return `<path d="M52 ${y} L120 ${y + 48} L52 ${y + 96}" fill="none" stroke="${c1}" stroke-width="6" opacity="${0.55 - i * 0.05}"/>
  <path d="M${W - 52} ${y} L${W - 120} ${y + 48} L${W - 52} ${y + 96}" fill="none" stroke="${c1}" stroke-width="6" opacity="${0.55 - i * 0.05}"/>`;
      }).join('\n  ');
    case 'stars':
      return Array.from({ length: 70 }, (_, i) => {
        const angle = (i * 137.5 * Math.PI) / 180;
        const edge = i % 2 === 0;
        const x = edge ? 40 + ((i * 53) % 260) : W - 40 - ((i * 53) % 260);
        const y = 90 + ((i * 97) % (H - 180));
        const r = 1.4 + (Math.abs(Math.sin(angle)) * 3).toFixed(2) * 1;
        return `<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" fill="#ffffff" opacity="${(0.25 + Math.abs(Math.cos(angle)) * 0.6).toFixed(2)}"/>`;
      }).join('\n  ');
    case 'circuit':
      return Array.from({ length: 6 }, (_, i) => {
        const y = 200 + i * 150;
        return `<path d="M40 ${y} H150 L200 ${y + 50} H250" fill="none" stroke="${c1}" stroke-width="3" opacity="0.5"/>
  <circle cx="250" cy="${y + 50}" r="7" fill="${c1}" opacity="0.8"/>
  <path d="M${W - 40} ${y} H${W - 150} L${W - 200} ${y + 50} H${W - 250}" fill="none" stroke="${c1}" stroke-width="3" opacity="0.5"/>
  <circle cx="${W - 250}" cy="${y + 50}" r="7" fill="${c1}" opacity="0.8"/>`;
      }).join('\n  ');
    case 'bolts':
      return `
  <path d="M150 220 L92 470 L162 470 L104 720" fill="none" stroke="${c1}" stroke-width="9" stroke-linejoin="miter" opacity="0.75"/>
  <path d="M${W - 150} 220 L${W - 92} 470 L${W - 162} 470 L${W - 104} 720" fill="none" stroke="${c1}" stroke-width="9" opacity="0.75"/>
  <path d="M0 0 H420 L300 120 H0 Z" fill="${c1}" opacity="0.18"/>
  <path d="M${W} ${H} H${W - 420} L${W - 300} ${H - 120} H${W} Z" fill="${c1}" opacity="0.18"/>`;
    case 'halftone':
      return Array.from({ length: 11 }, (_, row) =>
        Array.from({ length: 5 }, (_, col) => {
          const r = 3 + col * 2.2;
          const y = 130 + row * 92;
          return `<circle cx="${46 + col * 34}" cy="${y}" r="${r}" fill="${c1}" opacity="${0.6 - col * 0.08}"/>
  <circle cx="${W - 46 - col * 34}" cy="${y}" r="${r}" fill="${c1}" opacity="${0.6 - col * 0.08}"/>`;
        }).join('\n  ')
      ).join('\n  ');
    case 'deco':
    default:
      return `
  <path d="M120 120 H300 M120 120 V300" stroke="${c1}" stroke-width="5" fill="none" opacity="0.8"/>
  <path d="M${W - 120} 120 H${W - 300} M${W - 120} 120 V300" stroke="${c1}" stroke-width="5" fill="none" opacity="0.8"/>
  <path d="M120 ${H - 120} H300 M120 ${H - 120} V${H - 300}" stroke="${c1}" stroke-width="5" fill="none" opacity="0.8"/>
  <path d="M${W - 120} ${H - 120} H${W - 300} M${W - 120} ${H - 120} V${H - 300}" stroke="${c1}" stroke-width="5" fill="none" opacity="0.8"/>
  <path d="M900 60 l34 34 -34 34 -34 -34 Z" fill="${c1}" opacity="0.8"/>`;
  }
}

function buildSvg({ title, tagline, c1, c2, motif }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${c2}" stop-opacity="0.6"/>
    </linearGradient>
    <linearGradient id="top" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#04060b" stop-opacity="0.94"/>
      <stop offset="100%" stop-color="#04060b" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="bottom" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="#04060b" stop-opacity="0.96"/>
      <stop offset="100%" stop-color="#04060b" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="side" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#04060b" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#04060b" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <!-- edge shading: keeps the centre of the photo completely clear -->
  <rect x="0" y="0" width="${W}" height="240" fill="url(#top)"/>
  <rect x="0" y="${H - 300}" width="${W}" height="300" fill="url(#bottom)"/>
  <rect x="0" y="0" width="300" height="${H}" fill="url(#side)"/>
  <g transform="translate(${W} 0) scale(-1 1)"><rect x="0" y="0" width="300" height="${H}" fill="url(#side)"/></g>

  ${motifMarkup(motif, c1)}

  <!-- metal rails -->
  <rect x="0" y="0" width="${W}" height="14" fill="url(#g1)"/>
  <rect x="0" y="${H - 14}" width="${W}" height="14" fill="url(#g1)"/>
  <rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="${c1}" stroke-width="3" opacity="0.45"/>

  <!-- title plate (top band only) -->
  <g>
    <rect x="${W / 2 - 430}" y="46" width="860" height="104" fill="#04060b" opacity="0.72"/>
    <rect x="${W / 2 - 430}" y="46" width="860" height="104" fill="none" stroke="${c1}" stroke-width="2" opacity="0.8"/>
    <text x="${W / 2}" y="112" text-anchor="middle" font-family="Bahnschrift, 'Arial Narrow', Impact, sans-serif" font-size="62" letter-spacing="10" fill="#ffffff">${title}</text>
  </g>
  <text x="${W / 2}" y="186" text-anchor="middle" font-family="Bahnschrift, 'Arial Narrow', sans-serif" font-size="26" letter-spacing="12" fill="${c1}" opacity="0.9">${tagline}</text>
</svg>
`;
}

mkdirSync(OUT_DIR, { recursive: true });
for (const frame of FRAMES) {
  writeFileSync(join(OUT_DIR, `${frame.file}.svg`), buildSvg(frame), 'utf8');
  console.log(`wrote ${frame.file}.svg`);
}
console.log(`\n${FRAMES.length} frames written to ${OUT_DIR}`);
