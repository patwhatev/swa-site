import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { entry } from "./data";

// the front door: one image you choose (src/data/entry.json, or the Squarespace "entry" page) and the name
export default function Entry() {
  const nav = useNavigate();
  const to = entry.link || "/recordings";

  useEffect(() => {
    const onKey = e => (e.key === "Enter" || e.key === "ArrowRight") && !e.target.closest?.("a,button") && nav(to);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [nav, to]);

  return (
    <div className="enter">
      <div className="top">
        <span className="a">Saint With Acne</span>
      </div>
      <h2>
        Saint
        <br />
        With
        <br />
        Acne
      </h2>
      {entry.image && (
        <Link className="art" to={to}>
          <img src={entry.image} alt="" />
        </Link>
      )}
      <div className="bot">
        <span className="a">
          <Link to="/recordings">Recordings</Link>
          <Link to="/garments">Garments</Link>
          <Link to="/info">Info</Link>
        </span>
        {entry.caption && <span className="b mute">{entry.caption}</span>}
      </div>
    </div>
  );
}
