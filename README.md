# Saint With Acne

Source for [saintwithacne.com](https://www.saintwithacne.com): an archive of SWA garments and recordings.

The site is a coded front end. Squarespace stays behind it for product management and checkout.

## How it works

- **Garments:** products are managed in Squarespace. Before each build, a sync script pulls the catalogue from `https://saintwithacne.squarespace.com/garments?format=json`. That is the built-in Squarespace address, which keeps working after the domain points here. Photos are served from Squarespace's image CDN.
- **Era:** comes from product tags in Squarespace, such as `era 1 - 2025`.
- **Recordings:** albums come from Bandcamp. Each album lists its physical formats (cassette, LP) and has Bandcamp's slim embedded player.
- **Checkout:** the cart lives on this site. At checkout, the visitor is handed off to Squarespace's own checkout, which handles payment, shipping and tax.
- **Sync:** the sync script runs on every build and once a day via GitHub Actions, and can also be started manually.

## Design

The site is an academic, stripped-down archive.

- **Phone:** one garment fills the screen. Tapping turns the page through each photo, then on to the next piece. A corner triangle opens the piece's details.
- **Desktop:** a catalogue layout, with the index, the photo and the object label side by side.

Mockup: https://claude.ai/artifact/NcHwN6Va5kWtbJmn2zmDcR

## Status

Setting up. The stack follows [life-capsule](https://github.com/patwhatev) (Vite + React).
