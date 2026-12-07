import { useState } from "react";

// Squarespace's CDN resizes on request (?format=750w); Bandcamp covers come in fixed sizes
const WIDTHS = [500, 750, 1000, 1500, 2500];
const isSq = src => src?.includes("squarespace-cdn.com");
const isBc = src => src?.includes("bcbits.com");

// slow or metered connections get smaller files and no look-ahead loading
const conn = typeof navigator !== "undefined" ? navigator.connection : null;
export const slow = () => !!conn && (conn.saveData || /(^|-)(2g|3g)$/.test(conn.effectiveType || ""));

export const sq = (src, w) => (isSq(src) ? `${src}?format=${w}w` : src);
export const srcSet = src =>
  isSq(src) ? WIDTHS.filter(w => !slow() || w <= 750).map(w => `${sq(src, w)} ${w}w`).join(", ") : undefined;

// a tiny version that arrives almost at once and sits behind the real image while it loads
export const tiny = src => (isSq(src) ? sq(src, 100) : isBc(src) ? src.replace(/_\d+\.jpg$/, "_42.jpg") : null);
export const holder = (src, fit = "contain") => {
  const t = tiny(src);
  return t ? { backgroundImage: `url("${t}")`, backgroundSize: fit, backgroundPosition: "center", backgroundRepeat: "no-repeat" } : undefined;
};

export function preload(src, sizes = "60vw") {
  if (!src || slow()) return;
  const i = new Image();
  i.sizes = sizes;
  const set = srcSet(src);
  if (set) i.srcset = set;
  i.src = sq(src, 1000);
}

// idle: hold back the real file (just the tiny preview, if hint) until it's wanted
export function Pic({ src, alt, sizes = "60vw", className = "", loading, priority, idle, hint = true }) {
  const [done, setDone] = useState(false);
  if (idle) return <img className={`${className} loading`} alt={alt} style={hint ? holder(src) : undefined} draggable={false} />;
  return (
    <img
      className={`${className}${done ? " loaded" : " loading"}`}
      src={sq(src, slow() ? 750 : 1000)}
      srcSet={srcSet(src)}
      sizes={sizes}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      style={done ? undefined : holder(src)}
      onLoad={() => setDone(true)}
      draggable={false}
    />
  );
}
