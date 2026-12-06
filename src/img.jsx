// Squarespace's CDN resizes on request (?format=750w); Bandcamp covers are fixed sizes
const WIDTHS = [500, 750, 1000, 1500, 2500];
const isSq = src => src?.includes("squarespace-cdn.com");

export const sq = (src, w) => (isSq(src) ? `${src}?format=${w}w` : src);
export const srcSet = src => (isSq(src) ? WIDTHS.map(w => `${sq(src, w)} ${w}w`).join(", ") : undefined);

export function preload(src, sizes = "60vw") {
  if (!src) return;
  const i = new Image();
  i.sizes = sizes;
  const set = srcSet(src);
  if (set) i.srcset = set;
  i.src = sq(src, 1000);
}

export function Pic({ src, alt, sizes = "60vw", className, loading }) {
  return <img className={className} src={sq(src, 1000)} srcSet={srcSet(src)} sizes={sizes} alt={alt} loading={loading} draggable={false} />;
}
