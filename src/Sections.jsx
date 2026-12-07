import { useEffect, useRef, useState } from "react";
import { SECTIONS } from "./data";

// Aural / Material: a plain pair under the header rule on desktop, a dropdown at top centre on phones
export default function Sections({ current, onPick }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const label = current ? SECTIONS[current].label : "Info";

  useEffect(() => {
    if (!open) return;
    const away = e => !box.current?.contains(e.target) && setOpen(false);
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [open]);

  return (
    <>
      <nav className="secs">
        {Object.entries(SECTIONS).map(([s, v]) => (
          <button key={s} className={s === current ? "on" : ""} onClick={() => onPick(s)}>{v.label}</button>
        ))}
      </nav>
      <div className={`sel${open ? " open" : ""}`} ref={box}>
        <button className="cur" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)}>
          {label}
          <i aria-hidden="true" />
        </button>
        {open && (
          <div className="opts">
            {Object.entries(SECTIONS)
              .filter(([s]) => s !== current)
              .map(([s, v]) => (
                <button key={s} onClick={() => (setOpen(false), onPick(s))}>{v.label}</button>
              ))}
          </div>
        )}
      </div>
    </>
  );
}
