import { useEffect, useState } from "react";
import { entry } from "./data";
import { sq, srcSet } from "./img";

// the front door: one full-bleed image, the cross over it, and Enter. Entering drives through the
// cross (the puncture) and leaves you inside, on the list. Images: src/data/entry.json, or the
// first image on the Squarespace "entry" page.
export default function Entry({ onEnter }) {
  const [going, setGoing] = useState(false);
  const enter = () => {
    if (going) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onEnter();
    setGoing(true);
    setTimeout(onEnter, 1350);
  };

  useEffect(() => {
    const onKey = e => e.key === "Enter" && enter();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  return (
    <div className={`enter${going ? " in" : ""}`}>
      {entry.image && <img className="bg" src={sq(entry.image, 1500)} srcSet={srcSet(entry.image)} sizes="100vw" alt="" />}
      {entry.overlay && (
        <button className="x" onClick={enter} aria-label="Enter">
          <img src={sq(entry.overlay, 1000)} alt="" />
        </button>
      )}
      <button className="go" onClick={enter}>Enter</button>
    </div>
  );
}
