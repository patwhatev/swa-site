import garmentData from "./data/garments.json";
import albumData from "./data/albums.json";
import entryData from "./data/entry.json";

const slugify = s => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-");

// Bandcamp cover sizes: _10 is 1200px, _16 is 700px
export const albumArt = (id, size = 10) => (id ? `https://f4.bcbits.com/img/a${id}_${size}.jpg` : null);

export const garments = garmentData.garments;

// checkout happens on the Squarespace store, on each piece's own product page
export const STORE = new URL(garmentData.source).origin;
export const productUrl = id => {
  const g = garments.find(x => x.id === id);
  return g?.productPath ? STORE + g.productPath : null;
};
export const albums = albumData.map(a => ({ ...a, slug: slugify(a.title), photos: [{ src: albumArt(a.art), w: 1, h: 1 }] }));
export const entry = entryData;

export const SECTIONS = {
  aural: { label: "Aural", list: albums, num: k => `R${String(k + 1).padStart(2, "0")}` },
  material: { label: "Material", list: garments, num: k => String(k + 1).padStart(3, "0") },
};

// stock and prices are still being sorted in Squarespace; this only reads what's there
export const status = g => (g.stock === "unlimited" ? "archive" : g.stock > 0 ? "available" : "sold");
export const money = v => (v == null ? "" : `$${Number(v).toLocaleString("en-US")}`);
export const time = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export const sentence = s => (s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s);

// eras come from Squarespace tags like "era 1 - 2025"
export const eraNum = e => +(/era\s*(\d+)/i.exec(e || "")?.[1] ?? 1e9);
export const eraName = e => (e ? e.replace(/^era\s*(\d+)\s*[-–—]\s*/i, "Era $1, ") : "Undated");
export function byEra() {
  const m = new Map();
  garments.forEach((g, k) => {
    const e = g.era || "";
    if (!m.has(e)) m.set(e, []);
    m.get(e).push(k);
  });
  return [...m].sort((a, b) => eraNum(a[0]) - eraNum(b[0]));
}
