import Link from 'next/link';

const GAMES = [
  { emoji: '♟️', name: 'Chess', variants: ['Blitz', 'Rapid', 'Classical'] },
  { emoji: '🎯', name: 'Darts', variants: ['501', '301', 'Cricket'] },
  { emoji: '🏸', name: 'Badminton', variants: ['Singles', 'Doubles (2v2)'] },
  { emoji: '🎾', name: 'Tennis', variants: ['Singles', 'Doubles (2v2)'] },
  { emoji: '🏓', name: 'Pickleball', variants: ['Singles', 'Doubles (2v2)'] },
  { emoji: '🎱', name: 'Billiards', variants: ['8-Ball', '9-Ball', 'Snooker'] },
];

const FEATURES = [
  {
    title: 'Per-Variant Elo & Doubles',
    desc: 'Separate ratings for every ruleset and team size. 2v2 doubles uses team-average Elo so every partner is rated fairly.',
  },
  {
    title: 'Live Match Scorer',
    desc: 'Built-in scoring engines for rally games, tennis sets, 501 darts legs, chess outcomes, and billiards races.',
  },
  {
    title: 'Tournaments & Brackets',
    desc: 'Run Single Elimination, Round Robin, or Swiss tournaments with automated match scheduling and court assignments.',
  },
  {
    title: 'Venues & Court Status',
    desc: 'Discover local clubs, see live court/table/board availability, and assign matches directly to stations.',
  },
  {
    title: 'Rivals & Challenges',
    desc: 'Track head-to-head records against your biggest rivals and send ranked or casual match challenges.',
  },
  {
    title: 'Open REST API',
    desc: 'Integrate club displays, Discord bots, or custom dashboards using our documented OpenAPI endpoints.',
  },
];

const APK_DOWNLOAD_URL =
  process.env.NEXT_PUBLIC_APK_URL ||
  'https://github.com/tildemark/MatchRank/releases/latest/download/app-release.apk';
const PLAY_STORE_URL =
  process.env.NEXT_PUBLIC_PLAY_STORE_URL || 'https://play.google.com/store/apps/details?id=ph.vector4.matchrank';

export default function HomePage() {
  return (
    <>
      <header className="nav">
        <div className="container nav-inner">
          <Link href="/" className="brand">
            <span className="brand-badge">🏆</span>
            <span>MatchRank</span>
          </Link>
          <nav className="nav-links">
            <Link href="/rankings" style={{ color: '#38bdf8', fontWeight: 600 }}>
              Rankings
            </Link>
            <Link href="/venues">Venues Map</Link>
            <Link href="/play">Web App</Link>
            <Link href="/admin">Admin</Link>
            <Link href="/api-docs">API Docs</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container">
            <div className="pill">Now with Billiards, Variants &amp; 2v2 Doubles</div>
            <h1>Competitive rankings for every game your club plays.</h1>
            <p>
              MatchRank brings per-variant Elo leaderboards, live scoring, court management, and tournament brackets
              into one fast Android app.
            </p>
            <div className="cta-row">
              <a href={PLAY_STORE_URL} target="_blank" rel="noreferrer" className="btn btn-primary">
                <span>▶</span>
                <span>Get it on Google Play</span>
              </a>
              <a href={APK_DOWNLOAD_URL} download className="btn btn-secondary">
                <span>⬇</span>
                <span>Download APK Direct</span>
              </a>
              <Link href="/api-docs" className="btn btn-secondary">
                <span>⚡</span>
                <span>Swagger API Docs</span>
              </Link>
            </div>
          </div>
        </section>

        <section id="games" className="section">
          <div className="container">
            <h2 className="section-title">Supported Games &amp; Variants</h2>
            <p className="section-sub">
              Every ruleset has its own Ranked and Casual Elo ladder so your Snooker rating stays separate from 8-Ball.
            </p>
            <div className="grid-3">
              {GAMES.map((g) => (
                <div key={g.name} className="card">
                  <h3>
                    {g.emoji} {g.name}
                  </h3>
                  <div className="variant-tags">
                    {g.variants.map((v) => (
                      <span key={v} className="tag">
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="section">
          <div className="container">
            <h2 className="section-title">Built for Clubs, Leagues &amp; Friends</h2>
            <p className="section-sub">Everything you need to run casual nights or competitive ranked seasons.</p>
            <div className="grid-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="card">
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>© {new Date().getFullYear()} MatchRank. All rights reserved.</span>
          <div className="footer-links">
            <a href={PLAY_STORE_URL} target="_blank" rel="noreferrer">
              Google Play
            </a>
            <a href={APK_DOWNLOAD_URL} download>
              Direct APK
            </a>
            <Link href="/api-docs">Swagger API</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
