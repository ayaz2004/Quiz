# Unistia brand kit

The mark is an open book with rising pages and a gold star, on deep green. The wordmark is "UNISTIA" in capitals with a star over the I.

| Colour | Hex |
|---|---|
| Green | `#1F5A45` |
| Mint | `#8DBFA6` |
| Light mint | `#D5E6DC` |
| Gold | `#E3C78A` |
| Cream | `#FBF7EF` |

## Files (`source/`, from the designer)
- `app-icon-1024.png`, `app-icon-512.png`: the app icon (mark above the wordmark, square)
- `icon-512.png`, `icon-192.png`, `unistia-icon.svg`: the mark on a rounded square
- `favicon.svg`, `favicon.ico`: a larger mark for small sizes
- `unistia-custom-logo-light.svg/png`: icon and wordmark, for light backgrounds
- `unistia-custom-logo-dark.svg/png`: icon and wordmark, for dark backgrounds
- `unistia-wordmark-light/dark.svg/png`: the wordmark alone

## Regenerate
```
node brand/build-brand.mjs
```
Renders every icon from `source/`: the website's favicon, app icons, logos and `og-image.png` in `frontend/public`, and the Flutter app's launcher icons (Android adaptive and themed, iOS, macOS, Windows, web) and in-app brand images. The app is looked for at `../jmi_quiz`; pass `--app <path>` for another place or `--no-app` for the website only. It needs Chrome or Edge installed.
