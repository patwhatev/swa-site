// Pulls the latest catalogue into src/data/.
//
//   npm run sync               garments (Squarespace) + albums (Bandcamp)
//   npm run sync:garments      garments only
//   npm run sync:albums        albums only
//
// Garments come from Squarespace's built-in address, not saintwithacne.com, so the sync keeps
// working once the domain points at this site. Manage products in Squarespace as usual:
//   - era: add a tag like "era 1 - 2025"
//   - description: product description; lines with a colon (pit-to-pit: 22") become measurements
//   - photos: the product's images, in order
//
// Albums: add { "id": <bandcamp album id>, "formats": ["Cassette"] } to src/data/albums.json and
// run the sync. The id is the number in any Bandcamp embed code (album=123...). Formats are
// physical only (Cassette, LP); digital is assumed. Everything else is refreshed from Bandcamp.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const SQSP = "https://saintwithacne.squarespace.com";
const COLLECTION = "/garments";
const GARMENTS = "src/data/garments.json";
const ALBUMS = "src/data/albums.json";
const UA = { "User-Agent": "Mozilla/5.0 (swa-site sync)" };

const args = process.argv.slice(2);
const only = args.find(a => a === "--garments" || a === "--albums");

const decode = s =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&rsquo;/g, "’").replace(/&nbsp;/g, " ")
   .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const slugify = s => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-");

async function getJSON(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

// ---------- garments ----------

// description HTML -> lines; "[tbd]" placeholders and divider lines are dropped
function lines(html) {
  if (!html) return [];
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split("\n")
    .map(l => decode(l).trim())
    .filter(l => l && !/^\[.*\]$/.test(l) && !/^[—–-]{3,}/.test(l) && !/^measurements$/i.test(l));
}

const isMeasure = l => /^(pit|length|sleeve|shoulder|waist|inseam|rise|hem|chest|width)[^:]*:/i.test(l);

function size(s) {
  const m = /^(\d+)x(\d+)/.exec(s || "");
  return m ? { w: +m[1], h: +m[2] } : { w: null, h: null };
}

function garment(it) {
  const v = it.structuredContent?.variants?.[0] || {};
  const desc = lines(it.excerpt || it.body);
  const eraTag = (it.tags || []).find(t => /^era\b/i.test(t.trim()));
  const photos = (it.items?.length ? it.items : [it]).map(p => ({
    src: p.assetUrl,
    ...size(p.originalSize || p.systemDataVariants),
  }));
  return {
    id: it.id,
    slug: slugify(it.title),
    title: decode(it.title),
    era: eraTag ? eraTag.trim() : null,
    tags: it.tags || [],
    notes: desc.filter(l => !isMeasure(l)),
    measurements: desc.filter(isMeasure).map(l => {
      const i = l.indexOf(":");
      return { label: l.slice(0, i).trim().toLowerCase(), value: l.slice(i + 1).trim() };
    }),
    photos,
    // commerce: kept for the cart/checkout work, not shown as truth yet
    price: v.priceMoney?.value ?? null,
    stock: v.unlimited ? "unlimited" : v.qtyInStock ?? 0,
    variantId: v.id ?? null,
    productPath: it.fullUrl,
  };
}

async function syncGarments() {
  const items = [];
  let url = `${SQSP}${COLLECTION}?format=json`;
  while (url) {
    const page = await getJSON(url);
    items.push(...(page.items || []));
    const p = page.pagination;
    url = p?.nextPage && p.nextPageOffset ? `${SQSP}${COLLECTION}?format=json&offset=${p.nextPageOffset}` : null;
  }
  const garments = items.map(garment);
  // unique slugs
  const seen = {};
  for (const g of garments) {
    const n = (seen[g.slug] = (seen[g.slug] || 0) + 1);
    if (n > 1) g.slug += `-${n}`;
  }
  const out = { source: `${SQSP}${COLLECTION}`, syncedAt: new Date().toISOString(), garments };
  writeFileSync(GARMENTS, JSON.stringify(out, null, 2) + "\n");
  const photos = garments.reduce((n, g) => n + g.photos.length, 0);
  console.log(`garments: ${garments.length} pieces, ${photos} photos -> ${GARMENTS}`);
}

// ---------- albums ----------

async function fetchAlbum(id) {
  // Node's fetch gets a bot-check page from Bandcamp; curl gets the real embed page
  const html = execFileSync("curl", ["-sL", "--fail", "-A", "Mozilla/5.0", `https://bandcamp.com/EmbeddedPlayer/album=${id}/size=large/`], {
    encoding: "utf8",
    maxBuffer: 8e6,
  });
  const m = html.match(/data-player-data="([^"]*)"/);
  if (!m) throw new Error(`album ${id}: no player data`);
  const d = JSON.parse(decode(m[1]));
  return {
    title: d.album_title,
    artist: d.artist,
    url: d.linkback,
    art: d.album_art_id,
    year: d.publish_date ? new Date(d.publish_date).getUTCFullYear() : null,
    tracks: d.tracks.map(t => ({ id: t.id, title: t.title, duration: Math.round(t.duration) })),
  };
}

async function syncAlbums() {
  const current = existsSync(ALBUMS) ? JSON.parse(readFileSync(ALBUMS, "utf8")) : [];
  const out = [];
  for (const a of current) {
    try {
      out.push({ id: a.id, formats: a.formats || [], ...(await fetchAlbum(a.id)) });
    } catch (e) {
      console.error(e.message, "(kept previous data)");
      out.push(a);
    }
    await new Promise(r => setTimeout(r, 300)); // be gentle
  }
  writeFileSync(ALBUMS, JSON.stringify(out, null, 2) + "\n");
  console.log(`albums: ${out.length} -> ${ALBUMS}`);
}

try {
  if (only !== "--albums") await syncGarments();
  if (only !== "--garments") await syncAlbums();
} catch (e) {
  // a failed sync must not break a build: keep the last good data
  console.error(`sync failed: ${e.message}`);
  console.error("keeping the data already in src/data/");
}
