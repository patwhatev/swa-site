import { useEffect, useState } from "react";
import { entry } from "./data";
import { holder, sq, srcSet } from "./img";

// the front door: one full-bleed image, the cross over it, and Enter. Entering is quiet: the
// cross softens away, the image pales to white, and you're on the list. Images: src/data/entry.json, or the
// first image on the Squarespace "entry" page.
export default function Entry({ onEnter }) {
  const [going, setGoing] = useState(false);
  const [ready, setReady] = useState(false);
  const enter = () => {
    if (going) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onEnter();
    setGoing(true);
    setTimeout(onEnter, 900);
  };

  useEffect(() => {
    const onKey = e => e.key === "Enter" && enter();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  return (
    <div className={`enter${going ? " in" : ""}${ready ? " ready" : ""}`} style={holder(entry.image, "cover")}>
      {entry.image && (
        <img className="bg" src={sq(entry.image, 1500)} srcSet={srcSet(entry.image)} sizes="100vw" alt="" fetchPriority="high" decoding="async" onLoad={() => setReady(true)} />
      )}
      {entry.overlay && (
        <button className="x" onClick={enter} aria-label="Enter">
          <img src={sq(entry.overlay, 1000)} alt="" fetchPriority="high" />
        </button>
      )}
      <button className="go" onClick={enter}>Enter</button>
    </div>
  );
}
