# Saint With Acne

Source for [saintwithacne.com](https://www.saintwithacne.com): recordings and garments.

The site is a coded front end. Squarespace stays behind it for product management and checkout.

## How it works

- **Garments:** products are managed in Squarespace. Before each build, `npm run sync` pulls the catalogue from `https://saintwithacne.squarespace.com/garments?format=json`. That is the built-in Squarespace address, which keeps working after the domain points here. Photos are served from Squarespace's image CDN.
- **Era:** comes from product tags in Squarespace, such as `era 1 - 2025`. The index groups garments by era.
- **Aural:** albums come from Bandcamp, including each album's description and credits (behind "About this record"). Each album lists its physical formats (cassette, LP) and has Bandcamp's slim embedded player.
- **Home:** the entry shows once per browser; after that the name leads to the list of links.
- **Entry:** one full-bleed image with the cross over it and Enter. Entering drives through the cross and lands on the list of links. Images are set in `src/data/entry.json` (`image` and `overlay`); the first image on a Squarespace page with the URL slug `entry` replaces `image`.
- **Checkout:** chosen pieces are kept on this site. Acquire sends one piece straight to its Squarespace product page; several are opened one by one in a single Squarespace tab, where they gather into one checkout. (Squarespace doesn't let other sites add to its checkout directly.)
- **Info:** about and contact, from `src/data/info.json`.
- **Sync:** runs before every build and keeps the last good data if Squarespace or Bandcamp can't be reached.

## Design

A Swiss collection viewer: one object at a time on a white wall, never two photos side by side.

- **Aural** (records) and **Material** (garments). Material has **Scan**, only the object, and **Detail**, the record around it; Aural is always Detail, since the tracklist matters. Detail shows the record around it: identity on the left, the physical object (or the tracklist and player) on the right. Clicking the object in Study zooms in.
- **Gestures:** click either side, Prev / Next, arrow keys, trackpad swipe, touch drag. Next stays within Aural or Material. `?` lists everything.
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

Vercel (project `swa-site`), serving saintwithacne.com and www. `vercel.json` sends every path to `index.html` so links like `/material/mlvf-tee` load the app.

## Info page

Edit `src/data/info.json`: `about` is a list of paragraphs, `email` is optional, `links` are shown as Contact (the first) and Elsewhere (the rest). Empty fields are left out.
