// Builds every BarberFlow logo asset from ONE master monogram.
//   cd brand-tools && npm i && node build-brand.mjs
// Wordmarks are shaped with HarfBuzz (correct Arabic joining) and converted
// to outlines, so the SVGs need no web fonts.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import * as hb from 'harfbuzzjs';
const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '..', 'client', 'public', 'brand');
for (const d of ['logos', 'icons', 'exports', 'reference']) mkdirSync(join(OUT, d), { recursive: true });

export const C = { charcoal: '#121212', navy: '#1A2332', brass: '#C9A267', cream: '#F2EDE4' };

/* ------------------------------------------------------------------ */
/* Master monogram (reconstructed from the identity board).            */
/* Left: barber-pole column cut by three diagonal stripes, with a top  */
/* serif. Middle: the B stem, joined to a hairline top stroke. Right:  */
/* two bowls separated from the stem by a narrow slit; the lower bowl  */
/* opens with a diagonal wedge. Box: x 30..662, y 30..650.             */
/* ------------------------------------------------------------------ */
const MARK_BOX = { x: 30, y: 30, w: 632, h: 620 };
const STEM_W = 130; // clear-space unit X

const pole = [
  // top piece with serif
  'M30 30H190V130L70 225V62C70 46 56 38 30 38Z',
  'M70 270L190 175V290L70 385Z',
  'M70 430L190 335V450L70 545Z',
  'M70 590L190 495V650H70Z',
];
const stemAndUpperBowl =
  'M215 30H520C598 30 646 74 646 142C646 214 594 268 520 268H355V190H536C550 158 552 86 538 47H345V650H215Z';
const lowerBowl =
  'M355 310H500C605 310 662 386 662 480C662 580 605 650 505 650H355V620H498C546 620 566 560 566 480C566 396 540 335 498 335H450L355 445Z';
export const MARK_PATHS = [...pole, stemAndUpperBowl, lowerBowl];

// Optically simplified derivative for 16–24 px: two stripe cuts, wider gaps.
const SMALL_PATHS = [
  'M30 30H190V170L70 265V62C70 46 56 38 30 38Z',
  'M70 330L190 235V425L70 520Z',
  'M70 585L190 490V650H70Z',
  'M215 30H520C598 30 646 74 646 142C646 214 594 268 520 268H365V200H536C550 168 552 96 538 57H345V650H215Z'.replace('H345V650', 'H345V650'),
  'M365 310H500C605 310 662 386 662 480C662 580 605 650 505 650H365V610H498C546 610 566 560 566 480C566 396 540 345 498 345H455L365 450Z',
];

const markGroup = (fill, paths = MARK_PATHS) => `<g fill="${fill}">${paths.map((d) => `<path d="${d}"/>`).join('')}</g>`;

/* ------------------------------------------------------------------ */
/* Text → outlines                                                     */
/* ------------------------------------------------------------------ */
function loadFont(file, variations) {
  const data = readFileSync(join(here, 'fonts', file));
  const blob = new hb.Blob(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
  const face = new hb.Face(blob, 0);
  const font = new hb.Font(face);
  if (variations) font.setVariations(Object.entries(variations).map(([k, v]) => hb.Variation.fromString(`${k}=${v}`)));
  return { font, upem: face.upem, face };
}

function shapeToPaths({ font, upem }, text, { size, letterSpacing = 0 }) {
  const buf = new hb.Buffer();
  buf.addText(text);
  buf.guessSegmentProperties();
  hb.shape(font, buf);
  const infos = buf.getGlyphInfos();
  const pos = buf.getGlyphPositions();
  const glyphs = infos.map((g, i) => ({ g: g.codepoint, ax: pos[i].xAdvance, dx: pos[i].xOffset }));
  const s = size / upem;
  let x = 0;
  const parts = [];
  let minY = Infinity, maxY = -Infinity;
  for (const g of glyphs) {
    const d = font.glyphToPath(g.g);
    if (d) parts.push(`<path transform="translate(${((x + g.dx) * s).toFixed(2)} 0) scale(${s.toFixed(5)} ${(-s).toFixed(5)})" d="${d}"/>`);
    x += g.ax + letterSpacing * upem;
  }
  return { svg: parts.join(''), width: x * s };
}

const bodoni = loadFont('BodoniModa.ttf', { wght: 560, opsz: 11 });
const plexAr = loadFont('IBMPlexSansArabic-Medium.ttf');

// Cap height ~0.69em for Bodoni; Arabic is sized optically to match weight.
const EN = shapeToPaths(bodoni, 'BarberFlow', { size: 1000, letterSpacing: -0.005 });
const AR = shapeToPaths(plexAr, 'باربر فلو', { size: 900 });
const EN_CAP = 690;
const AR_TOP = 650; // tallest ascender (alef) above baseline at this size
const AR_DESC = 260;

/* ------------------------------------------------------------------ */
/* Lockups                                                             */
/* ------------------------------------------------------------------ */
const svgDoc = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" role="img" aria-label="${title}"><title>${title}</title>${body}</svg>\n`;

const placeMark = (x, y, height, fill, paths) => {
  const k = height / MARK_BOX.h;
  return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(5)}) translate(${-MARK_BOX.x} ${-MARK_BOX.y})">${markGroup(fill, paths)}</g>`;
};

function markOnly(fill) {
  const pad = 0; // tight viewBox; clear space is applied by the layout using it
  return svgDoc(MARK_BOX.w + pad * 2, MARK_BOX.h + pad * 2, placeMark(pad, pad, MARK_BOX.h, fill), 'BarberFlow');
}

function horizontal(lang, markFill, wordFill) {
  const word = lang === 'en' ? EN : AR;
  const top = lang === 'en' ? EN_CAP : AR_TOP;
  const markH = lang === 'en' ? EN_CAP * 1.62 : AR_TOP * 1.45;
  const k = markH / MARK_BOX.h;
  const markW = MARK_BOX.w * k;
  const gap = STEM_W * k * 2; // 2X
  const h = Math.max(markH, top + (lang === 'ar' ? AR_DESC : 0));
  const baseline = (h + top) / 2 + (lang === 'ar' ? -AR_DESC / 3 : 0);
  const w = markW + gap + word.width;
  // English: mark leads on the left. Arabic (RTL): mark leads on the right.
  const markX = lang === 'en' ? 0 : word.width + gap;
  const wordX = lang === 'en' ? markW + gap : 0;
  const body =
    placeMark(markX, (h - markH) / 2, markH, markFill) +
    `<g fill="${wordFill}" transform="translate(${wordX.toFixed(2)} ${baseline.toFixed(2)})">${word.svg}</g>`;
  return svgDoc(w, h, body, lang === 'en' ? 'BarberFlow' : 'باربر فلو');
}

function stacked(lang, markFill, wordFill) {
  const word = lang === 'en' ? EN : AR;
  const top = lang === 'en' ? EN_CAP : AR_TOP;
  const markH = word.width * 0.42;
  const markW = MARK_BOX.w * (markH / MARK_BOX.h);
  const gap = markH * 0.2;
  const w = Math.max(word.width, markW);
  const h = markH + gap + top + (lang === 'ar' ? AR_DESC : 40);
  const body =
    placeMark((w - markW) / 2, 0, markH, markFill) +
    `<g fill="${wordFill}" transform="translate(${((w - word.width) / 2).toFixed(2)} ${(markH + gap + top).toFixed(2)})">${word.svg}</g>`;
  return svgDoc(w, h, body, lang === 'en' ? 'BarberFlow' : 'باربر فلو');
}

function bilingual(markFill, wordFill, rule) {
  const markH = 1400;
  const k = markH / MARK_BOX.h;
  const markW = MARK_BOX.w * k;
  const colW = Math.max(EN.width, AR.width);
  const gap = 520;
  const w = colW * 2 + gap;
  const enX = (colW - EN.width) / 2;
  const arX = colW + gap + (colW - AR.width) / 2;
  const wordTop = markH + 300;
  const h = wordTop + AR_TOP + AR_DESC;
  const mark = (cx) => placeMark(cx - markW / 2, 0, markH, markFill);
  const body =
    mark(colW / 2) + mark(colW + gap + colW / 2) +
    `<rect x="${colW + gap / 2 - 2}" y="0" width="4" height="${h}" fill="${rule}"/>` +
    `<g fill="${wordFill}" transform="translate(${enX.toFixed(2)} ${(wordTop + EN_CAP).toFixed(2)})">${EN.svg}</g>` +
    `<g fill="${wordFill}" transform="translate(${arX.toFixed(2)} ${(wordTop + AR_TOP).toFixed(2)})">${AR.svg}</g>`;
  return svgDoc(w, h, body, 'BarberFlow | باربر فلو');
}

function appIcon(paths, { bg = C.navy, size = 1024, radius = 0.2237, markShare = 0.6, maskable = false } = {}) {
  const share = maskable ? 0.5 : markShare; // maskable: stay inside the 80% safe circle
  const markW = size * share;
  const markH = markW * (MARK_BOX.h / MARK_BOX.w);
  const r = maskable ? 0 : size * radius;
  const body =
    `<rect width="${size}" height="${size}" rx="${r}" fill="${bg}"/>` +
    placeMark((size - markW) / 2 + markW * 0.01, (size - markH) / 2, markH, C.brass, paths);
  return svgDoc(size, size, body, 'BarberFlow');
}

/* ------------------------------------------------------------------ */
/* Write                                                               */
/* ------------------------------------------------------------------ */
const files = {
  'logos/barberflow-mark-brass.svg': markOnly(C.brass),
  'logos/barberflow-mark-cream.svg': markOnly(C.cream),
  'logos/barberflow-mark-charcoal.svg': markOnly(C.charcoal),
  'logos/barberflow-mark-small-brass.svg': svgDoc(MARK_BOX.w, MARK_BOX.h, placeMark(0, 0, MARK_BOX.h, C.brass, SMALL_PATHS), 'BarberFlow'),
  'logos/barberflow-logo-en-horizontal-dark.svg': horizontal('en', C.brass, C.cream),
  'logos/barberflow-logo-en-horizontal-light.svg': horizontal('en', C.charcoal, C.charcoal),
  'logos/barberflow-logo-en-stacked-dark.svg': stacked('en', C.brass, C.cream),
  'logos/barberflow-logo-en-stacked-light.svg': stacked('en', C.charcoal, C.charcoal),
  'logos/barberflow-logo-ar-horizontal-dark.svg': horizontal('ar', C.brass, C.cream),
  'logos/barberflow-logo-ar-horizontal-light.svg': horizontal('ar', C.charcoal, C.charcoal),
  'logos/barberflow-logo-ar-stacked-dark.svg': stacked('ar', C.brass, C.cream),
  'logos/barberflow-logo-ar-stacked-light.svg': stacked('ar', C.charcoal, C.charcoal),
  'logos/barberflow-logo-bilingual-dark.svg': bilingual(C.brass, C.cream, '#3a3328'),
  'icons/favicon.svg': appIcon(SMALL_PATHS, { bg: C.navy, radius: 0.18, markShare: 0.68 }),
  'icons/app-icon.svg': appIcon(MARK_PATHS),
  'icons/app-icon-maskable.svg': appIcon(MARK_PATHS, { maskable: true }),
};
for (const [p, s] of Object.entries(files)) writeFileSync(join(OUT, p), s);

// Raw path data for the React <Mark/> component, so UI and files never drift.
writeFileSync(
  join(here, '..', 'client', 'components', 'brand', 'markPaths.js'),
  `// GENERATED by brand-tools/build-brand.mjs — do not edit by hand.\n` +
    `export const MARK_VIEWBOX = '${MARK_BOX.x} ${MARK_BOX.y} ${MARK_BOX.w} ${MARK_BOX.h}';\n` +
    `export const MARK_PATHS = ${JSON.stringify(MARK_PATHS, null, 2)};\n` +
    `export const MARK_PATHS_SMALL = ${JSON.stringify(SMALL_PATHS, null, 2)};\n`
);

// Wordmark outlines for React lockups (same source as the SVG files).
writeFileSync(
  join(here, '..', 'client', 'components', 'brand', 'wordmarks.js'),
  `// GENERATED by brand-tools/build-brand.mjs — do not edit by hand.\n` +
    `export const WORDMARK_EN = { width: ${EN.width.toFixed(1)}, cap: ${EN_CAP}, svg: ${JSON.stringify(EN.svg)} };\n` +
    `export const WORDMARK_AR = { width: ${AR.width.toFixed(1)}, top: ${AR_TOP}, desc: ${AR_DESC}, svg: ${JSON.stringify(AR.svg)} };\n`
);

/* PNG exports + icons */
// Rasterise at 2x the target size: density scales from the SVG's own units.
const png = (svgFile, out, width, height) => {
  const src = readFileSync(join(OUT, svgFile), 'utf8');
  const vbW = Number(src.match(/viewBox="0 0 ([\d.]+)/)[1]);
  const density = Math.min(2400, Math.max(1, (72 * width * 2) / vbW));
  return sharp(join(OUT, svgFile), { density }).resize(width, height, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(join(OUT, out));
};

const jobs = [
  ['icons/favicon.svg', 'icons/favicon-16.png', 16, 16],
  ['icons/favicon.svg', 'icons/favicon-32.png', 32, 32],
  ['icons/favicon.svg', 'icons/favicon-48.png', 48, 48],
  ['icons/app-icon.svg', 'icons/apple-touch-icon-180.png', 180, 180],
  ['icons/app-icon.svg', 'icons/icon-192.png', 192, 192],
  ['icons/app-icon.svg', 'icons/icon-512.png', 512, 512],
  ['icons/app-icon-maskable.svg', 'icons/icon-maskable-512.png', 512, 512],
];
for (const name of Object.keys(files).filter((f) => f.startsWith('logos/'))) {
  const base = name.replace('logos/', 'exports/').replace('.svg', '');
  for (const [scale, w] of [['1x', 480], ['2x', 960], ['3x', 1440]]) jobs.push([name, `${base}@${scale}.png`, w, null]);
}
await Promise.all(jobs.map(([a, b, w, h]) => png(a, b, w, h)));

// favicon.ico with embedded PNGs (16, 32, 48).
const icoParts = [16, 32, 48].map((s) => readFileSync(join(OUT, `icons/favicon-${s}.png`)));
const header = Buffer.alloc(6 + 16 * icoParts.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(icoParts.length, 4);
let offset = header.length;
icoParts.forEach((buf, i) => {
  const s = [16, 32, 48][i];
  const e = 6 + i * 16;
  header.writeUInt8(s, e); header.writeUInt8(s, e + 1); header.writeUInt8(0, e + 2); header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(buf.length, e + 8); header.writeUInt32LE(offset, e + 12);
  offset += buf.length;
});
writeFileSync(join(OUT, 'icons/favicon.ico'), Buffer.concat([header, ...icoParts]));

copyFileSync(join(here, '..', 'brand-src', 'barberflow-identity-board.png'), join(OUT, 'reference', 'barberflow-identity-board.png'));
console.log(`Wrote ${Object.keys(files).length} SVGs and ${jobs.length} PNGs to ${OUT}`);
