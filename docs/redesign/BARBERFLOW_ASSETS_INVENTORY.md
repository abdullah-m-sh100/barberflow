# BarberFlow — Assets inventory

All brand assets are generated from one script so the UI and the downloadable files are the same artwork:
`cd brand-tools && npm install && node build-brand.mjs`. Wordmarks are real glyph outlines (harfbuzz shaping,
so Arabic joins correctly) — the SVGs need no fonts installed.

Fonts used for the outlines (OFL, licences in `brand-tools/fonts/`): Bodoni Moda (wght 560, opsz 11), IBM Plex Sans Arabic Medium.

## Logos — `client/public/brand/logos/` (SVG)
| File | Description |
|---|---|
| `barberflow-mark-{brass,cream,charcoal}.svg` | Master monogram |
| `barberflow-mark-small-brass.svg` | Simplified cut for ≤ 24 px |
| `barberflow-logo-en-horizontal-{dark,light}.svg` | Mark + "BarberFlow" |
| `barberflow-logo-ar-horizontal-{dark,light}.svg` | Mark + "باربر فلو" (mark on the reading-start side) |
| `barberflow-logo-en-stacked-{dark,light}.svg` | Stacked lockup |
| `barberflow-logo-ar-stacked-{dark,light}.svg` | Stacked Arabic lockup |
| `barberflow-logo-bilingual-dark.svg` | EN + AR together |

`dark` = for dark backgrounds (cream/brass art); `light` = for light backgrounds (charcoal/brass art).

## PNG exports — `client/public/brand/exports/`
Every logo/mark above at @1x, @2x, @3x (39 files).

## Icons — `client/public/brand/icons/`
| File | Use |
|---|---|
| `favicon.svg`, `favicon.ico` (16/32/48), `favicon-{16,32,48}.png` | Browser tab |
| `apple-touch-icon-180.png` | iOS home screen |
| `icon-192.png`, `icon-512.png`, `app-icon.svg` | PWA / manifest |
| `icon-maskable-512.png`, `app-icon-maskable.svg` | Android adaptive (navy safe-zone background) |

Wired up in `app/layout.jsx` metadata and `public/manifest.webmanifest`.

## Code assets
`client/components/brand/markPaths.js` (generated: monogram paths), `Mark.jsx`, `Logo.jsx`.

## Reference
`brand-src/barberflow-identity-board.png` (original board), copy in `client/public/brand/reference/`.

## Photography (Unsplash, loaded through `lib/unsplashLoader.js`)
Hero interior `1585747860715-2ba37e788b70` · haircut `1622286342621-4bd786c2447c` · beard `1599351431202-1e0f0137899a`
· tools `1621605815971-fbc98d665033` · sign-in `1503951914875-452162b0f3f1`. Darkened in CSS (`brightness`) to sit on charcoal.
