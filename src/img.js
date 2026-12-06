// Squarespace's CDN resizes on request: ?format=750w etc.
const WIDTHS = [500, 750, 1000, 1500, 2500];

export const sq = (src, w) => `${src}?format=${w}w`;
export const srcSet = src => WIDTHS.map(w => `${sq(src, w)} ${w}w`).join(", ");

export function preload(src, sizes = "100vw") {
  const i = new Image();
  i.sizes = sizes;
  i.srcset = srcSet(src);
  i.src = sq(src, 1000);
}
