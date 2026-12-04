---
name: jp-design-references
description: Real-world DESIGN.md specs (colors, typography, spacing, components) from Japanese games, entertainment, education and mobile-first services — Nintendo, Cygames, Square Enix, LINE, Mercari, pixiv, KUMON, etc. Use when choosing a visual direction, design tokens or component styles that should feel like a Japanese app, or when the user asks to make the UI feel more Japanese. Pair with the jp-design skill for CJK typography rules.
---

# Japanese design references

Curated subset of [kzhrknt/awesome-design-md-jp](https://github.com/kzhrknt/awesome-design-md-jp) (MIT, commit `531ec8a`). Each file follows the Google Stitch DESIGN.md format: section headers in English, descriptions in Japanese, values measured from the real site (CSS custom properties, font stacks, line-height, letter-spacing, components).

## How to use

1. Read only the 2–4 references that match the screen you are working on; don't load them all.
2. Borrow **patterns and principles** (density, hierarchy, Japanese font stacks, line-height, color roles, component shapes). Do **not** copy a brand's identity (logos, signature color + layout combos) — the app must keep its own identity.
3. Typography values (font stacks, `line-height`, `letter-spacing`, `palt`, kinsoku) are the most transferable part — apply them consistently.
4. When defining the project's own `DESIGN.md`, use `references/_template.md` as the structure.

## Index

### Games & entertainment
| File | Service | Keywords |
|---|---|---|
| `references/nintendo.md` | Nintendo Japan | Friendly, iconic red, spacious, clean, consumer-first (line-height 2.0) |
| `references/cygames.md` | Cygames | Monochrome, heavy, bold, gaming, content-first |
| `references/square-enix.md` | Square Enix | Dark, sharp, rectangular, gaming, portal |
| `references/bandainamco.md` | Bandai Namco Ent. | Dark canvas, content-first, high-density portal, platform badges |
| `references/capcom.md` | CAPCOM | Corporate portal, section color coding, compact typesetting |
| `references/sega.md` | SEGA | Corporate, clean, blue identity, news media |
| `references/abema.md` | ABEMA | Dark, immersive, entertainment, vivid |
| `references/sanrio.md` | Sanrio | Pastel, pop, pill shapes, rounded, character-driven |
| `references/pixiv.md` | pixiv | Creative, vivid, light, gallery-like, systematic |

### Education
| File | Service | Keywords |
|---|---|---|
| `references/kumon.md` | KUMON | Friendly, colorful, educational, trustworthy, warm |
| `references/benesse.md` | Benesse | Warm gray, corporate blue, editorial headings, education trust |

### Mobile-first apps & consumer services
| File | Service | Keywords |
|---|---|---|
| `references/line.md` | LINE | Green, bold, messenger, friendly, modern |
| `references/mercari.md` | Mercari | Simple, trust, whitespace, functional |
| `references/smartnews.md` | SmartNews | 4-color category badges, system-ui native feel, mobile-first |
| `references/paypay.md` | PayPay | Bold headlines, vivid blue + red accent, campaign-driven |
| `references/note.md` | note | Readable, warm, content-first, calm |
| `references/cookpad.md` | Cookpad | Warm, homey, practical, UGC |
| `references/muji.md` | MUJI | Plain, serene, undecorated, whitespace |

The full collection has 688 services; see the upstream repo or its [gallery](https://kzhrknt.github.io/awesome-design-md-jp/gallery.html) if another reference is needed.
