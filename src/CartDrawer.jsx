import { useEffect, useState } from "react";
import { useCart } from "./cart";
import { sq } from "./img";
import { money } from "./garments/Details";

export default function CartDrawer() {
  const { items, remove, open, setOpen, toast } = useCart();
  const [handoff, setHandoff] = useState(false);
  const total = items.reduce((s, x) => s + Number(x.price || 0), 0);

  useEffect(() => {
    if (!open) setHandoff(false);
    const onKey = e => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className={`scrim${open ? " on" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer${open ? " on" : ""}`} aria-label="Cart" aria-hidden={!open}>
        <div className="dhead">
          <h2>Cart</h2>
          <button className="x" aria-label="Close cart" onClick={() => setOpen(false)}>×</button>
        </div>
        <div className="lines">
          {items.length ? (
            items.map(x => (
              <div className="line" key={x.id}>
                {x.photo && <img src={sq(x.photo, 500)} alt="" />}
                <div>
                  <div className="tt">{x.title}</div>
                  <button className="rm" onClick={() => remove(x.id)}>Remove</button>
                </div>
                <span className="price">{money(x.price)}</span>
              </div>
            ))
          ) : (
            <p className="empty">Nothing in the cart yet.</p>
          )}
        </div>
        <div className="sum"><span>Subtotal</span><span>{money(total)}</span></div>
        <button className="go" disabled={!items.length} onClick={() => setHandoff(true)}>Continue to checkout</button>
        {/* TODO: hand the cart to Squarespace checkout (see README) */}
        {handoff && (
          <div className="handoff">
            Checkout isn't connected yet. This is where the cart goes to Squarespace's checkout.
          </div>
        )}
        <p className="note">Payment, shipping and tax are handled by Squarespace.</p>
      </aside>
      <div className={`toast${toast ? " on" : ""}`} role="status">{toast}</div>
    </>
  );
}
