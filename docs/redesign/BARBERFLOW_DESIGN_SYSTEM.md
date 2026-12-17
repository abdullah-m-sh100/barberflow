# BarberFlow — Design system

Tokens live in one place: `client/app/globals.css` (`@theme`, Tailwind v4). Components use the token
utilities only (`bg-surface`, `text-brass`, `border-line` …).

## Colour
| Token | Hex | Use |
|---|---|---|
| `charcoal` / `bg` | #121212 | Page background |
| `bg-deep` | #0C0C0C | Footer, timeline canvas |
| `surface` | #1C1C1C | Cards, inputs |
| `raised` | #242424 | Menus, dialogs, drawer |
| `line` | #303030 | Hairline borders |
| `control` | #77736D | Input / secondary button borders |
| `navy` / `navy-raised` | #1A2332 / #212C3E | Structural panels (reasons band, date stub, admin nav) |
| `brass` / `-hover` / `-pressed` | #C9A267 / #D9B77D / #B58B50 | Primary action, selection, prices |
| `cream` | #F2EDE4 | Text |
| `muted` / `subtle` | #A39F98 / #898680 | Secondary text |
| `success` / `warning` / `danger` / `info` | #82BA98 / #E1B777 / #E59A93 / #9FB8D4 | Status (always with icon or text) |

Rule: brass fill always carries charcoal text. Brass is never decoration.

## Type
| Role | Family | Notes |
|---|---|---|
| Display (`font-display`) | Bodoni Moda (opsz axis) | Headings, numbers (times, prices, dates) |
| UI / body (`font-sans`) | Manrope | 15–17 px body, `tnum` for figures |
| Arabic | IBM Plex Sans Arabic 400/500/600 | Applied to everything when `lang="ar"`, line-height 1.7, no tracking |

Arabic UI keeps Latin digits (`ar-JO-u-nu-latn`) for times and prices; times are wrapped `dir="ltr"`.

## Shape, depth, motion
Radii: sm 4 / md 8 / lg 12 / xl 16. One float shadow for menus/dialogs. `--ease-out-soft`, `animate-rise`
(slot buttons, confirmations), `.reveal` on scroll; all disabled under `prefers-reduced-motion`.
Focus: 2 px brass outline (`:focus-visible`).

## Components (`client/components`)
| Component | Path |
|---|---|
| Button (`primary`, `secondary`, `quiet`, `danger`, `dangerText`; sm/md/lg) | `ui/Button.jsx` |
| Field (label, error, trailing slot) | `ui/Field.jsx` |
| Notice (error/success/info, icon + text) | `ui/Notice.jsx` |
| Skeleton, Reveal | `ui/` |
| DurationMeter (5-minute slanted ticks) | `ui/DurationMeter.jsx` |
| Mark (monogram, auto small cut under 24 px), Logo (language-aware lockup) | `brand/` |
| Header (lang toggle, account menu, mobile drawer), Footer | root |

## i18n / RTL
- Cookie `bf_lang` (en|ar) read in `app/layout.jsx` → `<html lang dir>`; toggle in header, footer and login.
- `lib/i18n/dict.js` (all copy, EN + AR), `I18nProvider` → `useI18n()` gives `t`, `fmt` (shop-timezone Intl formatters), `serverMsg`.
- Layout uses logical utilities (`ms/me/ps/pe/start/end`, `border-s`) and `rtl:` variants; chevrons swap in RTL; the monogram is never mirrored.
