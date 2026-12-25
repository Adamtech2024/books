# AuTron Books — ebook shop

Static storefront for Adam Aqil's 19 ebooks and 5 bundles, live at
https://adamtech2024.github.io/books/

## What's here

- `index.html` — the whole shop. All catalog data (titles, blurbs, prices, file paths)
  is in the `window.SHOP` JSON near the bottom.
- `style.css`, `main.js` — design, filters, and the buy sheet.
- `assets/covers/` — cover art. `assets/og.jpg` — social preview image.
- `assets/fonts/` — self-hosted Instrument Serif + Inter (WOFF2 subsets).
- `files/<id>/` — the EPUBs and bundle ZIPs. Unlisted; no page links to them directly.
- `404.html` — friendly not-found page.

## How buying works

Every book and bundle has a **Pay on Revolut** button that opens
https://revolut.me/adamtech2024. After paying, the buyer taps
**I've paid — show my download** and the file unlocks right in the sheet.
It is an honour-system shop: no accounts, no checkout backend.

## Changing something

Prices, titles and blurbs: edit the `window.SHOP` object in `index.html`
(and the matching card text), then commit and push. GitHub Pages redeploys in a minute or two.

To add a new book: drop the `.epub` into a new `files/<id>/` folder, add a `files` entry
and a card in the shelf, a cover in `assets/covers/`, and an item in `window.SHOP`.

## Preview locally

    python3 -m http.server 8000

then open http://localhost:8000/.
