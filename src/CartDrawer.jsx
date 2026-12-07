import { useEffect, useState } from "react";
import { useCart } from "./cart";
import { STORE, garments, money, productUrl, status } from "./data";
import { sq } from "./img";

// The pieces someone has chosen. Squarespace only lets its own pages add to its checkout, so
// Acquire hands over there: one piece goes straight to its product page; several open one by one
// in a single Squarespace tab, where they collect into one checkout.
const TAB = "swa-store";

export default function CartDrawer() {
  const { items, remove, open, setOpen } = useCart();
  const [handoff, setHandoff] = useState(false);
  const total = items.reduce((s, x) => s + Number(x.price || 0), 0);

  // anything sold since it was chosen drops out
  useEffect(() => {
    items.forEach(x => {
      const g = garments.find(y => y.id === x.id);
      if (!g || status(g) !== "available") remove(x.id);
    });
  }, [items, remove]);

  useEffect(() => {
    if (!open) setHandoff(false);
    const onKey = e => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const acquire = () => {
    if (items.length === 1) {
      const url = productUrl(items[0].id);
      if (url) return (location.href = url);
    }
    setHandoff(true);
  };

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
            items.map((x, i) => (
              <div className="line" key={x.id}>
                {x.photo && <img src={sq(x.photo, 500)} alt="" loading="lazy" />}
                <div>
                  <div className="t">{x.title}</div>
                  {handoff ? (
                    <a className="step" href={productUrl(x.id)} target={TAB} rel="noopener">
                      {i + 1}. Add on Squarespace
                    </a>
                  ) : (
                    <button className="mute" onClick={() => remove(x.id)}>Remove</button>
                  )}
                </div>
                <span>{money(x.price)}</span>
              </div>
            ))
          ) : (
            <p className="mute">Nothing selected.</p>
          )}
        </div>
        <div className="sum"><span>Subtotal</span><span>{money(total)}</span></div>
        {handoff ? (
          <>
            <p className="handoff">Add each piece on Squarespace. They gather in one tab, then check out once.</p>
            <a className="go" href={`${STORE}/cart`} target={TAB} rel="noopener">Check out on Squarespace</a>
            <button className="mute" onClick={() => setHandoff(false)}>Back</button>
          </>
        ) : (
          <button className="go" disabled={!items.length} onClick={acquire}>Acquire</button>
        )}
        <p className="mute">Payment, shipping and tax are handled by Squarespace.</p>
      </aside>
    </>
  );
}
