import { useEffect, useSyncExternalStore } from "react";
import info from "./data/info.json";

// a card over whatever you're on, just the email; set it in src/data/info.json
let open = false;
const subs = new Set();
const set = v => ((open = v), subs.forEach(f => f()));
export const openInfo = () => set(true);
export const closeInfo = () => set(false);
export const useInfo = () =>
  useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => open);

export default function InfoCard() {
  const shown = useInfo();
  useEffect(() => {
    if (!shown) return;
    // swallow keys so the viewer underneath doesn't move; Esc closes
    const onKey = e => {
      e.stopImmediatePropagation();
      if (e.key === "Escape") closeInfo();
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [shown]);
  if (!shown) return null;
  return (
    <div className="infocard" onClick={closeInfo}>
      <div className="card" role="dialog" aria-label="Info" onClick={e => e.stopPropagation()}>
        <p>{info.email}</p>
      </div>
    </div>
  );
}
