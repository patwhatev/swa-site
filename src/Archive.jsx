import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useCart } from "./cart";
import { SECTIONS, byEra, eraName, money, status } from "./data";
import { Pic, preload, slow } from "./img";
import { CROSS, albumRecord, garmentRecord } from "./Records";
import Sections from "./Sections";
import { openInfo, useInfo } from "./Info";
import { PHONE, useMedia } from "./useMedia";

// where you were in each section, so switching back returns you there
const last = { aural: "", material: "" };

export default function Archive() {
  const { section } = useParams();
  if (!SECTIONS[section]) return <Navigate to="/" replace />;
  return <Viewer key={section} section={section} />;
}

const record = (section, it, num, track, setTrack) =>
  section === "material" ? garmentRecord(it, num) : albumRecord(it, num, track, setTrack);

function Viewer({ section }) {
  const { slug } = useParams();
  const nav = useNavigate();
  const phone = useMedia(PHONE);
  const { list, num } = SECTIONS[section];
  const found = list.findIndex(x => x.slug === slug);
  const cur = Math.max(found, 0);
  const it = list[cur];

  const [pos, setPos] = useState({ cur, view: 0 });
  const view = pos.cur === cur ? Math.min(pos.view, it.photos.length - 1) : 0;
  const [detailPref, setDetailPref] = useState(() => localStorage.getItem("swa-mode") !== "scan"); // Detail unless someone chose Scan
  const scanOnly = section === "material";
  const study = !scanOnly || detailPref;
  const [zoom, setZoom] = useState(false);
  const [track, setTrack] = useState(null);
  const [index, setIndex] = useState(false);
  const [help, setHelp] = useState(false);
  const infoOpen = useInfo();
  const { items, open: cartOpen, setOpen: setCart } = useCart();
  const pic = useRef(null);

  useEffect(() => {
    if (found < 0 && list.length) nav(`/${section}/${list[0].slug}`, { replace: true });
  }, [found, list, section, nav]);
  useEffect(() => {
    last[section] = it.slug;
    setZoom(false);
    setTrack(null);
    document.title = `${it.title.toUpperCase()} · Saint With Acne`;
  }, [section, it]);
  useEffect(() => {
    preload(it.photos[view + 1]?.src || list[(cur + 1) % list.length].photos[0]?.src);
  }, [it, view, cur, list]);

  const go = useCallback(
    (k, v = 0) => {
      const n = (k + list.length) % list.length;
      setPos({ cur: n, view: v });
      setZoom(false);
      if (n !== cur) nav(`/${section}/${list[n].slug}`, { replace: true });
    },
    [cur, list, section, nav]
  );
  // photos of this piece first, then the next piece; never crosses into the other section
  const step = useCallback(
    d => {
      const v = view + d;
      if (v >= 0 && v < it.photos.length) go(cur, v);
      else if (d > 0) go(cur + 1, 0);
      else {
        const p = (cur - 1 + list.length) % list.length;
        go(p, list[p].photos.length - 1);
      }
    },
    [view, it, cur, list, go]
  );
  const setStudy = m => {
    if (!scanOnly) return;
    setDetailPref(m);
    localStorage.setItem("swa-mode", m ? "detail" : "scan");
    if (!m) setZoom(false);
  };
  const toSection = s => nav(`/${s}/${last[s]}`);

  // keyboard
  useEffect(() => {
    const onKey = e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "escape") return setIndex(false), setHelp(false), setZoom(false);
      if (index || cartOpen || help) return;
      if (k === "arrowright") e.preventDefault(), step(1);
      else if (k === "arrowleft") e.preventDefault(), step(-1);
      else if ((k === "s" || k === " ") && !phone) e.preventDefault(), setStudy(!study);
      else if (k === "i") setIndex(true);
      else if (k === "a") toSection("aural");
      else if (k === "m") toSection("material");
      else if (k === "?") setHelp(true);
      else if (/^[1-9]$/.test(k) && +k <= it.photos.length) go(cur, +k - 1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  // trackpad: a horizontal two-finger swipe arrives as wheel events with deltaX
  useEffect(() => {
    if (phone) return;
    let acc = 0, lock = 0;
    const onWheel = e => {
      if (index || cartOpen || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (Date.now() < lock) return;
      acc += e.deltaX;
      if (Math.abs(acc) > 60) {
        step(acc > 0 ? 1 : -1);
        acc = 0;
        lock = Date.now() + 650;
      }
    };
    addEventListener("wheel", onWheel, { passive: false });
    return () => removeEventListener("wheel", onWheel);
  }, [phone, index, cartOpen, step]);

  // touch screens at desktop width (tablets in landscape): drag to swipe.
  // touch events, because the browser cancels pointer events once it starts panning
  useEffect(() => {
    if (phone) return;
    let sx = null, sy = 0;
    const down = e => e.touches.length === 1 && ((sx = e.touches[0].clientX), (sy = e.touches[0].clientY));
    const up = e => {
      if (sx === null) return;
      const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    };
    addEventListener("touchstart", down, { passive: true });
    addEventListener("touchend", up);
    return () => (removeEventListener("touchstart", down), removeEventListener("touchend", up));
  }, [phone, step]);

  const header = (
    <header className="hdr">
      <Link className="name" to="/">Saint With Acne</Link>
      <Sections current={section} onPick={toSection} />
      <span className="mode">
        {scanOnly && (
          // one title that swaps: it names the view you'd move to, minus to strip back, plus to open up
          <button className="flip" onClick={() => setStudy(!study)}>
            {study ? "Scan" : "Detail"}<i aria-hidden="true">{study ? "\u2212" : "+"}</i>
          </button>
        )}
      </span>
      <span className="end">
        {!infoOpen && <button className="infolink" onClick={openInfo}>Info</button>}
        {index && <button onClick={() => setIndex(false)}>Close</button>}
        <button className="cross" aria-label={`Selected pieces: ${items.length}`} onClick={() => setCart(true)}>
          {CROSS}<span className="n">{items.length}</span>
        </button>
      </span>
    </header>
  );

  const overlays = (
    <>
      {index && <Index section={section} cur={cur} onPick={(s, k) => (setIndex(false), nav(`/${s}/${SECTIONS[s].list[k].slug}`))} />}
      {help && <Help onClose={() => setHelp(false)} />}
    </>
  );

  if (phone)
    return (
      <div className="app">
        {header}
        <Feed section={section} cur={cur} track={track} setTrack={setTrack} onCur={n => nav(`/${section}/${list[n].slug}`, { replace: true })} />
        {overlays}
      </div>
    );

  const { left, right } = record(section, it, num(cur), track, setTrack);
  const src = it.photos[view]?.src;
  const square = section === "aural";
  const look = e => {
    const r = e.currentTarget.getBoundingClientRect();
    pic.current?.style.setProperty("--ox", `${((e.clientX - r.left) / r.width) * 100}%`);
    pic.current?.style.setProperty("--oy", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className={`app${study ? " study" : ""}`}>
      {header}
      <div className="stage">
        <div className="side l">{left}</div>
        <div
          className={`obj${square ? " sq" : ""}${zoom ? " zoom" : ""}`}
          ref={pic}
          onClick={e => {
            if (study) {
              look(e);
              setZoom(!zoom);
            } else step(e.nativeEvent.offsetX < e.currentTarget.clientWidth * 0.4 ? -1 : 1);
          }}
          onMouseMove={e => zoom && look(e)}
        >
          {src && <Pic key={src} className="fade" priority src={src} alt={`${it.title}, ${view + 1} of ${it.photos.length}`} sizes="(min-width: 761px) 40vw, 100vw" />}
        </div>
        <div className="side r">{right}</div>
      </div>
      <div className="zone l" onClick={() => step(-1)} />
      <div className="zone r" onClick={() => step(1)} />
      <footer className="ftr">
        <span className="cap">
          <span className="mute">{num(cur)}</span>
          <span className="t">{it.title}{square && it.year ? `, ${it.year}` : ""}</span>
        </span>
        <span className="end">
          {it.photos.length > 1 && (
            <span className="vm">
              {it.photos.map((_, k) => (
                <button key={k} className={k === view ? "on" : ""} onClick={() => go(cur, k)}>{k + 1}</button>
              ))}
            </span>
          )}
          <span className="pn">
            <button onClick={() => go(cur - 1)}>Prev</button>
            <button onClick={() => go(cur + 1)}>Next</button>
          </span>
          <button className="mute" aria-label="Gestures" onClick={() => setHelp(true)}>?</button>
        </span>
      </footer>
      {overlays}
    </div>
  );
}

// phone: scroll up and down between pieces, swipe left and right through one piece's photos.
// The caption, photo numbers, corner and details slip are one fixed layer; only the photos move.
function Feed({ section, cur, track, setTrack, onCur }) {
  const { list, num } = SECTIONS[section];
  const feed = useRef(null);
  const [k, setK] = useState(cur);
  const [j, setJ] = useState(0);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(() => !sessionStorage.getItem("swa-hint"));

  // load what's on screen first. The next photo of this piece and the first photo of the pieces
  // either side come next, but not on slow connections. Once loaded, a photo stays loaded.
  const got = useRef(new Set());
  const fast = !slow();
  const want = (i, pi) => {
    const d = i - k, id = `${i}:${pi}`;
    if (got.current.has(id)) return true;
    const yes = d === 0 ? pi <= j + (fast ? 1 : 0) : fast && Math.abs(d) === 1 && pi === 0;
    if (yes) got.current.add(id);
    return yes;
  };

  useLayoutEffect(() => {
    feed.current.scrollTop = cur * feed.current.clientHeight;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!hint) return;
    sessionStorage.setItem("swa-hint", "1");
    const t = setTimeout(() => setHint(false), 4000);
    return () => clearTimeout(t);
  }, [hint]);

  const onScroll = () => {
    const f = feed.current;
    const n = Math.round(f.scrollTop / f.clientHeight);
    setHint(false);
    if (n === k || !list[n]) return;
    const st = f.children[n]?.querySelector(".strip");
    setK(n);
    setJ(st ? Math.round(st.scrollLeft / st.clientWidth) : 0);
    setOpen(false);
    onCur(n);
  };

  const it = list[k];
  const { left, right } = record(section, it, num(k), track, setTrack);

  return (
    <>
      <div className="feed" ref={feed} onScroll={onScroll}>
        {list.map((x, i) => (
          <section className="slide" key={x.slug}>
            <div
              className="strip"
              onScroll={e => {
                setHint(false);
                if (i === k) setJ(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth));
              }}
            >
              {x.photos.map((p, pi) => (
                <Pic key={p.src} src={p.src} alt={x.title} sizes="100vw" priority={i === k && pi === j} idle={!want(i, pi)} hint={Math.abs(i - k) <= 1} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="fcap">
        <span className="mute">{num(k)}</span>
        <span className="t">{it.title}</span>
      </div>
      {it.photos.length > 1 && (
        <div className="fdots">
          {it.photos.map((_, i) => <span key={i} className={i === j ? "on" : ""}>{i + 1}</span>)}
        </div>
      )}
      {/* a touch anywhere outside the open slip folds it away */}
      {open && <div className="slipback" onPointerDown={() => setOpen(false)} />}
      <div className={`slip${open ? " open" : ""}`}>{left}{right}</div>
      <button className={`tri${open ? " open" : ""}`} aria-label={open ? "Close details" : "Details"} onClick={() => setOpen(!open)}>
        <b>{open ? "\u2212" : "+"}</b>
      </button>
      <div className={`swipe-hint${hint ? "" : " gone"}`}>Scroll for the next piece · swipe for more photos</div>
    </>
  );
}

function Index({ section, cur, onPick }) {
  const row = (s, k, x, st) => (
    <button key={x.slug} className={s === section && k === cur ? "cur" : ""} onClick={() => onPick(s, k)}>
      <span className="mute">{SECTIONS[s].num(k)}</span>
      <span className="t">{x.title}</span>
      <span className="mute">{st}</span>
    </button>
  );
  const label = g => ({ available: money(g.price), sold: "Sold", archive: "Archive" })[status(g)];
  return (
    <div className="index">
      <section>
        <h3>Aural</h3>
        {SECTIONS.aural.list.map((a, k) => row("aural", k, a, a.year))}
      </section>
      <section className="wide">
        <h3>Material</h3>
        {byEra().map(([e, ks]) => (
          <div className="era" key={e || "undated"}>
            <h4>{eraName(e)}<span className="mute">{ks.length}</span></h4>
            {ks.map(k => row("material", k, SECTIONS.material.list[k], label(SECTIONS.material.list[k])))}
          </div>
        ))}
      </section>
      <section className="more">
        <h3><button onClick={openInfo}>Info</button></h3>
      </section>
    </div>
  );
}

function Help({ onClose }) {
  return (
    <div className="help" onClick={onClose}>
      <dl>
        <h2>Gestures</h2>
        <dt>Prev / Next</dt><dd>The previous or next piece</dd>
        <dt>Click either side, or ← →</dt><dd>Photos of this piece first, then the next piece</dd>
        <dt>Two-finger swipe, or drag</dt><dd>The same, on trackpads and touch screens</dd>
        <dt>1 2 3 4</dt><dd>A photo of this piece</dd>
        <dt>A / M</dt><dd>Aural or Material</dd>
        <dt>S or space</dt><dd>Scan or Detail (Material)</dd>
        <dt>Click the object in Detail</dt><dd>Examine it up close</dd>
        <dt>I</dt><dd>Index</dd>
        <dt>Esc</dt><dd>Close</dd>
      </dl>
    </div>
  );
}
