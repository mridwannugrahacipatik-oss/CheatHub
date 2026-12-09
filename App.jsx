import { useEffect, useMemo, useState } from "react";
import { Search, Gamepad2, Bookmark, Crown, Menu } from "lucide-react";

const fallbackGames = [
  { id: "rdr2", title: "Red Dead Redemption 2", platforms: ["PlayStation", "Xbox", "PC"], genre: "Open World", tag: "Panduan" },
  { id: "gta5", title: "Grand Theft Auto V", platforms: ["PlayStation", "Xbox", "PC"], genre: "Open World", tag: "Kode resmi" },
  { id: "sims4", title: "The Sims 4", platforms: ["PlayStation", "Xbox", "PC"], genre: "Simulation", tag: "Panduan" },
  { id: "minecraft", title: "Minecraft", platforms: ["PlayStation", "Xbox", "Switch", "PC"], genre: "Sandbox", tag: "Referensi" }
];

export default function App() {
  const [games, setGames] = useState(fallbackGames);
  const [dataSource, setDataSource] = useState("demo");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("Semua");
  const [saved, setSaved] = useState([]);
  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/games`)
      .then(response => { if (!response.ok) throw new Error("API unavailable"); return response.json(); })
      .then(result => { if (!cancelled && Array.isArray(result.data)) { setGames(result.data); setDataSource(result.source || "database"); } })
      .catch(() => { if (!cancelled) setDataSource("demo"); });
    return () => { cancelled = true; };
  }, []);
  const filtered = useMemo(() => games.filter(g =>
    (active === "Semua" || g.genre === active) &&
    (g.title.toLowerCase().includes(query.toLowerCase()) || (g.platforms || []).join(" ").toLowerCase().includes(query.toLowerCase()))
  ), [games, query, active]);

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Gamepad2 size={22}/></span>CheatHub</a>
      <nav><a href="#games">Jelajahi</a><a href="#saved">Favorit ({saved.length})</a><a href="#premium">Premium</a></nav>
      <button className="icon-button" aria-label="Menu"><Menu size={20}/></button>
    </header>
    <section className="hero">
      <p className="eyebrow">GAME COMPANION</p>
      <h1>Semua referensi game,<br/><span>dalam satu tempat.</span></h1>
      <p className="hero-copy">Cari panduan, referensi kode resmi, dan informasi kompatibilitas mod. Bukan injector atau bypass anti-cheat.</p>
      <label className="search-box"><Search size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari game atau platform..."/><kbd>SEARCH</kbd></label>
    </section>
    <section className="content" id="games">
      <div className="section-heading"><div><p className="eyebrow">LIBRARY</p><h2>Temukan game</h2></div><span className="muted">{filtered.length} game · {dataSource === "database" ? "Online" : "Mode demo"}</span></div>
      <div className="filters">{["Semua","Open World","Simulation","Sandbox"].map(x=><button key={x} className={active===x?"filter active":"filter"} onClick={()=>setActive(x)}>{x}</button>)}</div>
      <div className="game-grid">{filtered.map(g=><article className="game-card" key={g.title}>
        <div className="game-art"><Gamepad2 size={34}/><span>{g.tag}</span></div>
        <div className="game-info"><p className="genre">{g.genre}</p><h3>{g.title}</h3><p className="platform">{(g.platforms || []).join(" · ")}</p>
          <button className="save-button" onClick={()=>setSaved(s=>s.includes(g.title)?s.filter(v=>v!==g.title):[...s,g.title])}><Bookmark size={16} fill={saved.includes(g.title)?"currentColor":"none"}/>{saved.includes(g.title)?"Tersimpan":"Simpan"}</button>
        </div></article>)}{filtered.length===0&&<p className="empty">Game tidak ditemukan.</p>}</div>
    </section>
    <section className="premium" id="premium"><div><p className="eyebrow">CHEATHUB PLUS</p><h2>Kelola koleksi game dengan lebih rapi.</h2><p>Rencana fitur premium: koleksi tanpa batas, folder khusus, dan pengalaman bebas iklan.</p></div><div className="premium-icon"><Crown size={32}/></div></section>
    <footer><span>© 2026 CheatHub</span><span>Referensi gaming yang aman dan informatif.</span></footer>
  </main>;
}
