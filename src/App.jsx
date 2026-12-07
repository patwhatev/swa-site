import { useEffect } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import Home from "./Home";
import Archive from "./Archive";
import InfoCard, { openInfo } from "./Info";
import CartDrawer from "./CartDrawer";

// old addresses keep working
const Moved = ({ to }) => {
  const { slug } = useParams();
  return <Navigate to={`/${to}/${slug || ""}`} replace />;
};

// /info still works as an address: it opens the card over the list
const InfoRoute = () => {
  useEffect(openInfo, []);
  return <Navigate to="/" replace />;
};

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/info" element={<InfoRoute />} />
        <Route path="/recordings/:slug?" element={<Moved to="aural" />} />
        <Route path="/garments/:slug?" element={<Moved to="material" />} />
        <Route path="/:section/:slug?" element={<Archive />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <CartDrawer />
      <InfoCard />
    </>
  );
}
