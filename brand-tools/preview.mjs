// Contact sheets for visual review: node preview.mjs <outDir>
import sharp from 'sharp';
import { join } from 'node:path';
const B = join(import.meta.dirname, '..', 'client', 'public', 'brand');
const S = process.argv[2];
const bg = { r: 18, g: 18, b: 18, alpha: 1 };
const pad = (f, w) => sharp(join(B, f)).resize(w).flatten({ background: bg }).extend({ top: 40, bottom: 40, left: 40, right: 40, background: bg }).toBuffer();
const parts = [await pad('exports/barberflow-logo-en-stacked-dark@2x.png', 360), await pad('exports/barberflow-logo-ar-stacked-dark@2x.png', 360), await pad('exports/barberflow-logo-en-horizontal-dark@2x.png', 440), await pad('exports/barberflow-logo-ar-horizontal-dark@2x.png', 440)];
const m = await Promise.all(parts.map((p) => sharp(p).metadata()));
const top = Math.max(m[0].height, m[1].height);
await sharp({ create: { width: Math.max(m[0].width + m[1].width + 20, m[2].width), height: top + m[2].height + m[3].height + 40, channels: 4, background: '#2a2a2a' } })
  .composite([{ input: parts[0], left: 0, top: 0 }, { input: parts[1], left: m[0].width + 20, top: 0 }, { input: parts[2], left: 0, top: top + 20 }, { input: parts[3], left: 0, top: top + m[2].height + 40 }])
  .png().toFile(join(S, 'lockups.png'));
const ic = await Promise.all([16, 32, 48].map((s) => sharp(join(B, `icons/favicon-${s}.png`)).resize(s * 4, s * 4, { kernel: 'nearest' }).toBuffer()));
const app = await sharp(join(B, 'icons/icon-512.png')).resize(256).toBuffer();
await sharp({ create: { width: 720, height: 256, channels: 4, background: '#888' } })
  .composite([{ input: ic[0], left: 0, top: 0 }, { input: ic[1], left: 84, top: 0 }, { input: ic[2], left: 232, top: 0 }, { input: app, left: 444, top: 0 }])
  .png().toFile(join(S, 'icons.png'));
console.log('ok');
