/**
 * One doorway per age, drawn after a real opening of that time, in a 100 × 190 box.
 * They frame the photographs of the opening screen and stand as small emblems elsewhere.
 */
export const OPENINGS: Record<string, { d: string; after: string }> = {
  'stone-age': { after: 'the mouth of a rock shelter', d: 'M3 190V121C1 101 8 84 13 69C18 52 27 45 33 32C41 17 53 9 66 14C79 18 83 31 88 47C93 62 99 75 97 97L98 190Z' },
  'first-farmers': { after: 'a mud-brick doorway under a wooden lintel', d: 'M10 190L16 34Q16 28 22 28L78 26Q84 26 84 32L90 190Z' },
  'indus-age': { after: 'a corbelled brick arch over a drain at Mohenjo-daro', d: 'M6 190V88H13V76H20V64H27V52H34V40H41V28H59V40H66V52H73V64H80V76H87V88H94V190Z' },
  'vedic-iron-age': { after: 'a hut of bent bamboo and thatch', d: 'M6 190C6 150 8 118 14 90C21 56 34 24 50 14C66 24 79 56 86 90C92 118 94 150 94 190Z' },
  'magadha-maurya': { after: 'the Lomas Rishi cave, Barabar', d: 'M12 190L9 84C7 50 24 29 41 21Q47 18 50 8Q53 18 59 21C76 29 93 50 91 84L88 190Z' },
  'kushan-satavahana': { after: 'the horseshoe window of a chaitya hall', d: 'M15 190V122C3 111 1 92 3 75C7 43 28 24 44 18Q49 15 50 6Q51 15 56 18C72 24 93 43 97 75C99 92 97 111 85 122V190Z' },
  'gupta-age': { after: 'the T-shaped doorway of a Gupta temple', d: 'M3 60V16H97V60H85V190H15V60Z' },
  'regional-kingdoms': { after: 'the trefoil arch of a Kashmir temple', d: 'M7 190V90C-1 79 2 62 14 57C19 55 24 55 28 57C21 39 32 18 50 10C68 18 79 39 72 57C76 55 81 55 86 57C98 62 101 79 93 90V190Z' },
  'sultanates-vijayanagara': { after: 'the pointed arch of a sultanate gateway', d: 'M6 190V82C7 58 24 38 50 10C76 38 93 58 94 82V190Z' },
  'mughal-age': { after: 'a cusped arch of Shah Jahan’s time', d: 'M6 190V84C-1 77 1 66 9 63C5 54 11 45 20 45C20 36 28 30 36 32C38 24 44 20 50 9C56 20 62 24 64 32C72 30 80 36 80 45C89 45 95 54 91 63C99 66 101 77 94 84V190Z' },
  'company-age': { after: 'a round arch at a Company fort', d: 'M6 190V58A44 44 0 0 1 94 58V190Z' },
  'raj-freedom': { after: 'the shallow arch of a railway viaduct', d: 'M4 190V46Q50 10 96 46V190Z' },
  epilogue: { after: 'a plain modern doorway', d: 'M8 190V16H92V190Z' },
};

/** Hidden definitions, so that CSS can say clip-path: url(#open-indus-age). */
export const openingDefs = () => `<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${Object.entries(OPENINGS).map(([id, o]) => `<clipPath id="open-${id}" clipPathUnits="objectBoundingBox"><path transform="scale(.01 ${(1 / 190).toFixed(6)})" d="${o.d}"/></clipPath>`).join('')}</defs></svg>`;
export const openingIcon = (id: string, cls = 'door') => `<svg class="${cls}" viewBox="-3 0 106 193" aria-hidden="true" focusable="false"><path d="${OPENINGS[id]?.d ?? OPENINGS.epilogue.d}"/></svg>`;
