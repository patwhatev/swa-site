import { Navigate, Route, Routes } from "react-router-dom";
import Entry from "./Entry";
import Archive from "./Archive";
import Info from "./Info";
import CartDrawer from "./CartDrawer";

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Entry />} />
        <Route path="/info" element={<Info />} />
        <Route path="/:section/:slug?" element={<Archive />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <CartDrawer />
    </>
  );
}
