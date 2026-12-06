import { useEffect, useState } from "react";
import { useCart } from "./cart";
import { money } from "./data";
import { sq } from "./img";

// the pieces someone has chosen, until checkout hands them to Squarespace
export default function CartDrawer() {
  const { items, remove, open, setOpen } = useCart();
  const [handoff, setHandoff] = useState(false);
  const total = items.reduce((s, x) => s + Number(x.price || 0), 0);

  useEffect(() => {
    if (!open) setHandoff(false);
    const onKey = e => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <>
      <div className={`scrim${open ? " on" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer${open ? " on" : ""}`} aria-label="Selected pieces" aria-hidden={!open}>
        <div className="dhead">
          <h2>Selected</h2>
          <button onClick={() => setOpen(false)}>Close</button>
        </div>
        <div className="lines">
          {items.length ? (
            items.map(x => (
              <div className="line" key={x.id}>
                {x.photo && <img src={sq(x.photo, 500)} alt="" />}
                <div>
                  <div className="t">{x.title}</div>
                  <button className="mute" onClick={() => remove(x.id)}>Remove</button>
                </div>
                <span>{money(x.price)}</span>
              </div>
            ))
          ) : (
            <p className="mute">Nothing selected.</p>
          )}
        </div>
        <div className="sum"><span>Subtotal</span><span>{money(total)}</span></div>
        <button className="go" disabled={!items.length} onClick={() => setHandoff(true)}>Acquire</button>
        {/* TODO: hand the selection to Squarespace checkout (see README) */}
        {handoff && <p className="handoff">Checkout isn't connected yet. This is where the selection goes to Squarespace's checkout.</p>}
        <p className="mute">Payment, shipping and tax are handled by Squarespace.</p>
      </aside>
    </>
  );
}
