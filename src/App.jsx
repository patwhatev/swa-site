import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { useCart } from "./cart";
import Garments from "./garments/Garments";
import Recordings from "./recordings/Recordings";
import CartDrawer from "./CartDrawer";

export default function App() {
  const { items, setOpen } = useCart();
  const { pathname } = useLocation();
  const onGarments = pathname === "/" || pathname.startsWith("/garments");

  return (
    <>
      <header className="top">
        <NavLink to="/" className="mark">Saint With Acne</NavLink>
        <nav>
          <NavLink to="/" className={onGarments ? "active" : ""}>Garments</NavLink>
          <NavLink to="/recordings">Recordings</NavLink>
        </nav>
        <button className={`cartbtn${items.length ? " has" : ""}`} onClick={() => setOpen(true)}>
          Cart <b>{items.length}</b>
        </button>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Garments />} />
          <Route path="/garments/:slug" element={<Garments />} />
          <Route path="/recordings" element={<Recordings />} />
          <Route path="*" element={<Garments />} />
        </Routes>
      </main>
      <CartDrawer />
    </>
  );
}
