import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Entry from "./Entry";

// the entry page is seen once; after that, the name leads to a plain list of links
export default function Home() {
  const [first] = useState(() => !localStorage.getItem("swa-entered"));
  useEffect(() => {
    localStorage.setItem("swa-entered", "1");
    document.title = "Saint With Acne";
  }, []);
  if (first) return <Entry />;
  return (
    <nav className="menu">
      <Link to="/aural">Aural</Link>
      <Link to="/material">Material</Link>
      <Link to="/info">Info</Link>
    </nav>
  );
}
