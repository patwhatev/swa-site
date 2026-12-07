# Saint With Acne

Source for [saintwithacne.com](https://www.saintwithacne.com): recordings and garments.

The site is a coded front end. Squarespace stays behind it for product management and checkout.

## How it works

- **Garments:** products are managed in Squarespace. Before each build, `npm run sync` pulls the catalogue from `https://saintwithacne.squarespace.com/garments?format=json`. That is the built-in Squarespace address, which keeps working after the domain points here. Photos are served from Squarespace's image CDN.
- **Era:** comes from product tags in Squarespace, such as `era 1 - 2025`. The index groups garments by era.
- **Recordings:** albums come from Bandcamp. Each album lists its physical formats (cassette, LP) and has Bandcamp's slim embedded player.
- **Entry image:** the first image on a Squarespace page with the URL slug `entry`. Without that page, `src/data/entry.json` is used (image, optional caption, and where clicking it goes).
- **Checkout:** chosen pieces are kept on this site. Handing them to Squarespace's checkout is not connected yet.
- **Info:** about and contact, from `src/data/info.json`.
- **Sync:** runs before every build and keeps the last good data if Squarespace or Bandcamp can't be reached.

## Design

A Swiss collection viewer: one object at a time on a white wall, never two photos side by side.

- **View** shows only the object. **Study** shows the record around it: identity on the left, the physical object (or the tracklist and player) on the right. Clicking the object in Study zooms in.
- **Gestures:** click either side, Prev / Next, arrow keys, trackpad swipe, touch drag. Next stays within Recordings or Garments. `?` lists everything.
- **Phone:** scroll up and down between pieces, swipe left and right through a piece's photos. The corner triangle opens the details.
- **Type:** Inter Tight. Names and titles in heavy capitals, details in sentence case, 11px.

## Develop

```
npm install
npm run dev        # local site
npm run sync       # refresh garments, albums and the entry image
npm run build      # sync, then build into build/
```

## Hosting

GitHub Pages, deployed by `.github/workflows/pages.yml` on every push to main, daily at 09:17 UTC (to pick up Squarespace and Bandcamp changes), and on demand from the Actions tab. `public/CNAME` holds the domain. The build copies `index.html` to `404.html` so links like `/garments/mlvf-tee` load the app.

## Info page

Edit `src/data/info.json`: `about` is a list of paragraphs, `email` is optional, `links` are shown as Contact (the first) and Elsewhere (the rest). Empty fields are left out.
