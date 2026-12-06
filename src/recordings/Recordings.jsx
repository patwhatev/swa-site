import { useRef, useState } from "react";
import albums from "../data/albums.json";
import { PHONE, useMedia } from "../useMedia";

// Bandcamp cover sizes: _7 is 160px, _16 is 700px
const art = (id, size) => (id ? `https://f4.bcbits.com/img/a${id}_${size}.jpg` : null);
const time = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// the same slim Bandcamp player as life-capsule, recoloured for a white page
const playerSrc = (albumId, trackId) =>
  `https://bandcamp.com/EmbeddedPlayer/album=${albumId}/size=small/bgcol=ffffff/linkcol=111111/artwork=none/transparent=true/` +
  (trackId ? `track=${trackId}/` : "");

// albums listed like a nav; the open album's tracks nest under it; cover + player beside
export default function Recordings() {
  const [openId, setOpenId] = useState(albums[0]?.id);
  const [trackId, setTrackId] = useState(null);
  const player = useRef(null);
  const phone = useMedia(PHONE);
  const open = albums.find(a => a.id === openId);

  if (!albums.length) return null;

  const pickTrack = id => {
    setTrackId(id);
    if (phone) player.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  const now = open && (
    <div className="dnow">
      {open.art && <img src={art(open.art, 16)} alt={`${open.title} cover`} />}
      <h3>{open.title}</h3>
      <div className="dmeta">{open.artist}{open.year ? ` · ${open.year}` : ""}</div>
      {open.formats?.length > 0 && (
        <dl className="dfmt">
          <dt>Formats</dt>
          <dd>{open.formats.join(", ")}</dd>
        </dl>
      )}
      <iframe
        key={`${open.id}-${trackId}`}
        ref={player}
        className="bc"
        title={`${open.title} player`}
        src={playerSrc(open.id, trackId)}
        seamless
      />
      <p className="dhint">
        {trackId ? "Press play to start from this song" : "Press play to hear the whole album"} ·{" "}
        <a href={open.url} target="_blank" rel="noreferrer">Bandcamp ↗</a>
      </p>
    </div>
  );

  const list = (
    <ul className="dlist">
      {albums.map(a => (
        <li key={a.id}>
          <button className="dalb" aria-expanded={a.id === openId} onClick={() => { setOpenId(a.id); setTrackId(null); }}>
            {a.title}
            {a.year && <span className="dyr">{a.year}</span>}
          </button>
          {a.id === openId && (
            <ol className="dtr">
              {a.tracks.map(t => (
                <li key={t.id}>
                  <button aria-current={t.id === trackId} onClick={() => pickTrack(t.id)}>
                    <span>{t.title}</span>
                    <span className="dtime">{time(t.duration)}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </li>
      ))}
    </ul>
  );

  return <section className="recordings">{phone ? <>{now}{list}</> : <>{list}{now}</>}</section>;
}
