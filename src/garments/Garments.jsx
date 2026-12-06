import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import data from "../data/garments.json";
import { useCart } from "../cart";
import { PHONE, useMedia } from "../useMedia";
import { preload, sq, srcSet } from "../img";
import Details, { status, money, num } from "./Details";

const G = data.garments;
const mod = n => (n + G.length) % G.length;

// One piece at a time. Desktop: index | plate | label. Phone: the photo is the page,
// tap to turn through every photo then on to the next piece, corner triangle for details.
export default function Garments() {
  const { slug } = useParams();
  const nav = useNavigate();
  const loc = useLocation();
  const phone = useMedia(PHONE);
  const { open: cartOpen } = useCart();

  const found = G.findIndex(g => g.slug === slug);
  const cur = found < 0 ? 0 : found;
  const g = G[cur];
  const view = Math.min(loc.state?.view ?? 0, g.photos.length - 1);

  const [indexOpen, setIndexOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [hint, setHint] = useState(true);

  const go = (n, v = 0) => nav(`/garments/${G[mod(n)].slug}`, { replace: true, state: { view: v } });
  const setView = v => go(cur, v);
  const step = d => {
    const v = view + d;
    if (v >= 0 && v < g.photos.length) setView(v);
    else if (d > 0) go(cur + 1, 0);
    else go(cur - 1, G[mod(cur - 1)].photos.length - 1);
    setHint(false);
  };

  useEffect(() => {
    const t = setTimeout(() => setHint(false), 2600);
    return () => clearTimeout(t);
  }, []);

  // warm the next photo so tapping feels instant
  useEffect(() => {
    const next = g.photos[view + 1] || G[mod(cur + 1)].photos[0];
    if (next) preload(next.src);
  }, [cur, view]);

  useEffect(() => {
    const onKey = e => {
      if (e.key === "Escape") { setInfoOpen(false); setIndexOpen(false); }
      if (cartOpen) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); go(cur + 1); }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go(cur - 1); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    document.title = `${g.title} · Saint With Acne`;
  }, [g]);

  const photo = g.photos[view];

  return (
    <section className="garments">
      <div className={`index${indexOpen ? " open" : ""}`} aria-label="Index of garments">
        {G.map((x, n) => {
          const s = status(x);
          return (
            <button
              key={x.id}
              aria-current={n === cur}
              onClick={() => { go(n); setIndexOpen(false); }}
              ref={n === cur && !phone ? el => el?.scrollIntoView({ block: "nearest" }) : undefined}
            >
              <span className="no">{num(n)}</span>
              <span className="tt">{x.title}</span>
              <span className={`st ${s}`}>{s === "available" ? money(x.price) : s === "sold" ? "Sold" : "Archive"}</span>
            </button>
          );
        })}
      </div>

      <div className="plate">
        <div className="img" onClick={() => !phone && step(1)}>
          <img
            key={photo.src}
            src={sq(photo.src, 1000)}
            srcSet={srcSet(photo.src)}
            sizes={phone ? "100vw" : "calc(100vw - 610px)"}
            alt={`${g.title}, photo ${view + 1} of ${g.photos.length}`}
            width={photo.w || undefined}
            height={photo.h || undefined}
          />
        </div>

        {g.photos.length > 1 && (
          <div className="views">
            {g.photos.map((p, k) => (
              <button key={p.src} aria-current={k === view} aria-label={`Photo ${k + 1}`} onClick={() => setView(k)}>
                <img src={sq(p.src, 500)} alt="" />
              </button>
            ))}
          </div>
        )}

        <button className="tapzone tz-l" aria-label="Previous photo" onClick={() => step(-1)} />
        <button className="tapzone tz-r" aria-label="Next photo" onClick={() => step(1)} />

        <div className="cap">
          <span className="tt">{g.title}</span>
          <span className="capr">
            {g.photos.length > 1 && (
              <span className="vm">
                {g.photos.map((p, k) => (
                  <button key={p.src} aria-current={k === view} aria-label={`Photo ${k + 1} of ${g.photos.length}`} onClick={() => setView(k)}>
                    {k + 1}
                  </button>
                ))}
              </span>
            )}
            <button onClick={() => setIndexOpen(o => !o)}>{indexOpen ? "Close" : "Index"}</button>
          </span>
        </div>
        <div className={`hint${hint ? "" : " gone"}`}>Tap to turn the page</div>

        {phone && (
          <div className={`info${infoOpen ? " on" : ""}`} aria-live="polite" aria-hidden={!infoOpen}>
            <Details g={g} n={cur} view={view} setView={setView} compact />
          </div>
        )}
        <button className="corner" aria-label="About this piece" aria-expanded={infoOpen} onClick={() => setInfoOpen(o => !o)}>
          <span>+</span>
        </button>
      </div>

      {!phone && (
        <aside className="label" aria-live="polite">
          <Details g={g} n={cur} view={view} setView={setView} />
        </aside>
      )}
    </section>
  );
}
