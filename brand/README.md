# Unistia brand kit

The mark is an arched doorway (the university) with a star above an open book. It is gold on deep green.

| Colour | Hex |
|---|---|
| Green | `#1f5a45` |
| Dark green | `#123629` |
| Gold | `#d6ad5c` |
| Light gold | `#ecd08f` |
| Cream | `#f7f1e3` |

Wordmark: lowercase "unistia" set in bold Georgia (serif).

## Files
- `svg/`: editable vector sources (open them in Figma, Illustrator, Inkscape or a browser)
  - `unistia-icon.svg`: app icon with rounded corners
  - `unistia-icon-square.svg`: full square, for Play Store, WhatsApp and Instagram profile pictures
  - `unistia-mark-gold/green/white.svg`: the mark alone on a transparent background
  - `unistia-logo-horizontal.svg`: icon and wordmark, for light backgrounds
  - `unistia-logo-horizontal-dark.svg`: icon and wordmark on green
  - `unistia-logo-stacked.svg`: icon above the wordmark on green (posters, splash screens)
  - `og-image.svg`: the link preview card
- `png/`: high-resolution exports of the files above

The SVG wordmarks use the Georgia font. If a computer doesn't have Georgia, use the PNGs instead.

## Regenerate
```
node brand/build-brand.mjs
```
This rewrites `svg/` and `png/`, plus the favicon, app icons and `og-image.png` in `frontend/public`. It needs Chrome or Edge installed.
