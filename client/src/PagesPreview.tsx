import { useState } from "react";
import "./pages.css";

const features = [
  ["🫧", "Meet your axolotls", "A cozy home for collecting, caring for, and growing aquatic companions.", "Showcase"],
  ["⚔️", "Battle arena", "Elemental matchups, move energy, PP, and turn-based battle systems.", "Backend demo"],
  ["🪷", "Care and collection", "Explore care, pets, teams, inventory, and progression concepts.", "App preview"],
];

export default function PagesPreview() {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const artwork = `${import.meta.env.BASE_URL}images/axolotl-hero.svg`;

  return (
    <main className="pages-shell">
      <div className="pages-wrap">
        <nav className="pages-nav">
          <strong>🫧 MegaXolotls</strong>
          <span className="pages-pill">Static GitHub Pages preview</span>
        </nav>
        <section className="pages-hero">
          <div>
            <p className="pages-kicker">A little world, a lot of gills</p>
            <h1>Meet your next aquatic obsession.</h1>
            <p className="pages-lead">Discover the MegaXolotls universe: collectable companions, playful care systems, elemental battles, and a mobile-first game experience.</p>
            <div className="pages-actions">
              <a className="pages-button" href="https://github.com/Tamigucho/megaxolotls">Explore the source</a>
              <a className="pages-button secondary" href="https://github.com/Tamigucho/megaxolotls/blob/main/README.md">Read the README</a>
            </div>
          </div>
          <img className="pages-art" src={artwork} alt="MegaXolotls axolotl mascot artwork" />
        </section>
        <section className="pages-grid" aria-label="Game features">
          {features.map(([icon, title, description, status]) => (
            <article className="pages-card" key={title}>
              <span className="pages-icon" aria-hidden="true">{icon}</span>
              <h2>{title}</h2>
              <p>{description}</p>
              <span className="pages-status">{status}</span>
            </article>
          ))}
        </section>
        <aside className="pages-note">
          <strong>Preview build, not the full online game.</strong> GitHub Pages serves static files only. Sign-in, saved accounts, server-backed gameplay, and API operations require the separately hosted Express backend. This page intentionally makes no API calls.
        </aside>
        <footer className="pages-footer">
          <p>MegaXolotls · Static showcase</p>
          <button type="button" onClick={() => setDetailsOpen((value) => !value)}>{detailsOpen ? "Hide" : "Show"} hosting details</button>
          {detailsOpen && <p>Built from a dedicated Pages entry point. The full application build remains unchanged.</p>}
        </footer>
      </div>
    </main>
  );
}
