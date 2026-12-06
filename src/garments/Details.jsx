import { useCart } from "../cart";
import { sq } from "../img";

// stock and prices are still being sorted in Squarespace; this only reads what's there
export const status = g => (g.stock === "unlimited" ? "archive" : g.stock > 0 ? "available" : "sold");
export const money = v => (v == null ? "" : `$${Number(v).toLocaleString("en-US")}`);
export const num = n => String(n + 1).padStart(3, "0");
const LABEL = { available: "Available", sold: "Sold", archive: "Archive" };

// the object label: desktop sidebar, and the phone's white info layer (compact)
export default function Details({ g, n, view, setView, compact }) {
  const { add, has } = useCart();
  const s = status(g);

  let action;
  if (s === "available") {
    action = has(g.id)
      ? <button className="add" disabled>In cart</button>
      : <button className="add" onClick={() => add(g)}>Add to cart</button>;
  } else {
    action = <button className="add" disabled>{s === "sold" ? "Sold" : "Not for sale"}</button>;
  }

  return (
    <>
      <div>
        <div className="acc">SWA–G–{num(n)} · {LABEL[s]}</div>
        <h2>{g.title}</h2>
      </div>

      {compact && g.photos.length > 1 && (
        <div className="sheetviews">
          {g.photos.map((p, k) => (
            <button key={p.src} aria-current={k === view} aria-label={`Photo ${k + 1}`} onClick={() => setView(k)}>
              <img src={sq(p.src, 500)} alt="" />
            </button>
          ))}
        </div>
      )}

      <dl>
        <dt>Era</dt>
        <dd>{g.era || "—"}</dd>
        <dt>Edition</dt>
        <dd>One of one</dd>
        {g.measurements.map(m => (
          <Row key={m.label} label={m.label} value={m.value} />
        ))}
      </dl>

      {g.notes.length ? (
        <ul className="desc">
          {g.notes.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
      ) : (
        <p className="empty">No description yet.</p>
      )}

      <div className="buy">
        <span className="price">{s === "archive" ? "" : money(g.price)}</span>
        {action}
      </div>
      {!compact && <div className="keys">← → to move through the archive</div>}
    </>
  );
}

function Row({ label, value }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  );
}
