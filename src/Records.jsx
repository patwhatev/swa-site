import { useState } from "react";
import { useCart } from "./cart";
import { eraName, money, sentence, status, time } from "./data";

export const CROSS = (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M7 2h6v5h5v6h-5v5H7v-5H2V7h5z" fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

const Fld = ({ k, children }) =>
  children ? (
    <div className="fld">
      <span>{k}</span>
      <span>{children}</span>
    </div>
  ) : null;

// the same slim Bandcamp player as life-capsule, recoloured for a white page
const playerSrc = (albumId, trackId) =>
  `https://bandcamp.com/EmbeddedPlayer/album=${albumId}/size=small/bgcol=ffffff/linkcol=111111/artwork=none/transparent=true/` +
  (trackId ? `track=${trackId}/` : "");

function Acquire({ g }) {
  const { add, has } = useCart();
  if (status(g) !== "available") return null;
  if (has(g.id)) return <span className="mute">Added</span>;
  return (
    <button className="acq" onClick={() => add(g)}>
      {CROSS}Acquire
    </button>
  );
}

// a garment's record: identity on the left, the physical object on the right
export function garmentRecord(g, num) {
  const s = status(g);
  const [material, ...condition] = g.notes;
  const left = (
    <>
      <Fld k="No.">{num}</Fld>
      <h1>{g.title}</h1>
      <Fld k="Maker">Saint With Acne</Fld>
      <Fld k="Era">{eraName(g.era)}</Fld>
      <Fld k="Edition">One of one</Fld>
    </>
  );
  const right = (
    <>
      <Fld k="Material">{material ? sentence(material.replace(/\.$/, "")) : "Not recorded"}</Fld>
      <Fld k="Condition">{condition.length ? sentence(condition.map(x => x.replace(/\.$/, "")).join("; ")) : null}</Fld>
      {g.measurements.length ? (
        g.measurements.map(m => <Fld key={m.label} k={sentence(m.label)}>{m.value}</Fld>)
      ) : (
        <Fld k="Dimensions">Not yet measured</Fld>
      )}
      <Fld k="Status">{s === "available" ? `Available, ${money(g.price)}` : s === "sold" ? "Sold" : "In archive"}</Fld>
      <Acquire g={g} />
    </>
  );
  return { left, right };
}

function About({ a }) {
  const [open, setOpen] = useState(false);
  if (!a.about?.length && !a.credits?.length) return null;
  return (
    <div className={`about${open ? " open" : ""}`}>
      <button className="acq" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Close" : "About this record"}
      </button>
      {open && (
        <div className="blurb">
          {a.about?.map((p, i) => <p key={i}>{p}</p>)}
          {a.credits?.length > 0 && <p className="mute">{a.credits.join(". ")}.</p>}
        </div>
      )}
    </div>
  );
}

export function albumRecord(a, num, track, setTrack) {
  const left = (
    <>
      <Fld k="No.">{num}</Fld>
      <h1>{a.title}</h1>
      <Fld k="Artist">{a.artist}</Fld>
      <Fld k="Year">{a.year}</Fld>
      <Fld k="Formats">{["Digital", ...(a.formats || [])].join(", ")}</Fld>
      <Fld k="Length">{time(a.tracks.reduce((s, t) => s + t.duration, 0))}</Fld>
      <About key={a.id} a={a} />
    </>
  );
  const right = (
    <>
      <iframe
        className="player"
        title={`${a.title} player`}
        src={playerSrc(a.id, track)}
        seamless
        loading="lazy"
      />
      <ol className="tracks">
        {a.tracks.map((t, i) => (
          <li key={t.id} className={t.id === track ? "on" : ""} onClick={() => setTrack(t.id)}>
            <span className="mute">{i + 1}</span>
            <span>{t.title}</span>
            <span className="mute">{time(t.duration)}</span>
          </li>
        ))}
      </ol>
      {a.url && (
        <a className="acq" href={a.url} target="_blank" rel="noopener noreferrer">
          {a.formats?.length ? `Buy the ${a.formats[0].toLowerCase()} on Bandcamp` : "Bandcamp"}
        </a>
      )}
    </>
  );
  return { left, right };
}
