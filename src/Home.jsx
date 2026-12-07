import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Entry from "./Entry";
import { openInfo, useInfo } from "./Info";

// the entry is seen once per browser; after that, and once you're in, the name leads to the list
export default function Home() {
  const infoOpen = useInfo();
  const [first, setFirst] = useState(() => !localStorage.getItem("swa-entered"));
  useEffect(() => {
    document.title = "Saint With Acne";
  }, []);
  const inside = () => {
    localStorage.setItem("swa-entered", "1");
    setFirst(false);
  };
  return (
    <>
      <nav className="menu" hidden={infoOpen}>
        <Link to="/aural">Aural</Link>
        <Link to="/material">Material</Link>
        {!infoOpen && <button onClick={openInfo}>Info</button>}
      </nav>
      {first && <Entry onEnter={inside} />}
    </>
  );
}
