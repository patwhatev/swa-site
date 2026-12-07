// Pulls the latest catalogue into src/data/.
//
//   npm run sync               garments (Squarespace) + albums (Bandcamp)
//   npm run sync:garments      garments only
//   npm run sync:albums        albums only
//   npm run sync:entry         entry image only
//
// Garments come from Squarespace's built-in address, not saintwithacne.com, so the sync keeps
// working once the domain points at this site. Manage products in Squarespace as usual:
//   - era: add a tag like "era 1 - 2025"
//   - description: product description; lines with a colon (pit-to-pit: 22") become measurements
//   - photos: the product's images, in order
//
// Entry image: make a page in Squarespace with the URL slug "entry" (it can stay hidden from
// navigation) and put one image on it. Its first image becomes the front page. If the page doesn't
// exist, src/data/entry.json is used as it is; edit that file to set the image, caption or link.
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
const ENTRY = "src/data/entry.json";
const UA = { "User-Agent": "Mozilla/5.0 (swa-site sync)" };

const args = process.argv.slice(2);
const only = args.find(a => ["--garments", "--albums", "--entry"].includes(a));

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
    ...aboutAlbum(d.linkback),
  };
}

// the album's own page carries its description ("about") and credits; both become plain lines
function aboutAlbum(url) {
  if (!url) return {};
  try {
    const html = execFileSync("curl", ["-sL", "--fail", "-A", "Mozilla/5.0", url], { encoding: "utf8", maxBuffer: 8e6 });
    const block = cls => {
      const m = html.match(new RegExp(`class="tralbumData ${cls}"[^>]*>([\\s\\S]*?)</div>`));
      if (!m) return [];
      return decode(m[1].replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, ""))
        .split("\n").map(s => s.trim()).filter(Boolean);
    };
    return { about: block("tralbum-about"), credits: block("tralbum-credits") };
  } catch (e) {
    console.error(`about ${url}: ${e.message}`);
    return {};
  }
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

async function syncEntry() {
  const res = await fetch(`${SQSP}/entry?format=json`, { headers: UA });
  if (res.status === 404) return console.log("entry: no Squarespace page, using src/data/entry.json");
  if (!res.ok) throw new Error(`entry: HTTP ${res.status}`);
  const d = await res.json();
  // a gallery page lists items; a regular page carries its blocks as HTML
  const img =
    d.items?.find(x => x.assetUrl)?.assetUrl ||
    (d.mainContent || "").match(/https:\/\/images\.squarespace-cdn\.com\/[^"'\s?]+/)?.[0];
  if (!img) return console.log("entry: page has no image, using src/data/entry.json");
  const current = existsSync(ENTRY) ? JSON.parse(readFileSync(ENTRY, "utf8")) : {};
  writeFileSync(ENTRY, JSON.stringify({ ...current, image: img }, null, 2) + "\n");
  console.log(`entry: ${img}`);
}

const run = async (name, fn) => {
  try {
    await fn();
  } catch (e) {
    // a failed sync must not break a build: keep the last good data
    console.error(`${name} sync failed: ${e.message} (keeping the data already in src/data/)`);
  }
};

{
  if (!only || only === "--garments") await run("garments", syncGarments);
  if (!only || only === "--albums") await run("albums", syncAlbums);
  if (!only || only === "--entry") await run("entry", syncEntry);
}
