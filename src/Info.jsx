import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import info from "./data/info.json";

// about and contact; edit src/data/info.json (empty fields are left out)
export default function Info() {
  const nav = useNavigate();
  useEffect(() => {
    document.title = "INFO · Saint With Acne";
    const onKey = e => e.key === "Escape" && nav(-1);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [nav]);

  return (
    <div className="info">
      <header className="hdr">
        <Link className="name" to="/">Saint With Acne</Link>
        <span className="secs">
          <Link to="/recordings">Recordings</Link>
          <Link to="/garments">Garments</Link>
        </span>
        <span className="end">
          <span className="on">Info</span>
        </span>
      </header>
      <main>
        <h2>Info</h2>
        {info.about?.length > 0 && (
          <section className="about">
            <h3>About</h3>
            {info.about.map((p, i) => <p key={i}>{p}</p>)}
          </section>
        )}
        <section>
          <h3>Contact</h3>
          {info.email && <p><a href={`mailto:${info.email}`}>{info.email}</a></p>}
          {info.links.slice(0, 1).map(l => (
            <p key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></p>
          ))}
        </section>
        <section>
          <h3>Elsewhere</h3>
          {info.links.slice(1).map(l => (
            <p key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a></p>
          ))}
        </section>
      </main>
    </div>
  );
}
