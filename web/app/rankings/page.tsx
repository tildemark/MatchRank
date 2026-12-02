'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

type GameType = 'CHESS' | 'DARTS' | 'BADMINTON' | 'TENNIS' | 'PICKLEBALL' | 'BILLIARDS';
type MatchMode = 'RANKED' | 'CASUAL';
type LocationScope = 'GLOBAL' | 'COUNTRY' | 'REGION' | 'CITY' | 'COMMUNITY';

const GAMES: { id: GameType; emoji: string; label: string; variants: { code: string; label: string }[] }[] = [
  {
    id: 'CHESS',
    emoji: '♟️',
    label: 'Chess',
    variants: [
      { code: 'BLITZ', label: 'Blitz' },
      { code: 'RAPID', label: 'Rapid' },
      { code: 'CLASSICAL', label: 'Classical' },
    ],
  },
  {
    id: 'DARTS',
    emoji: '🎯',
    label: 'Darts',
    variants: [
      { code: '501', label: '501' },
      { code: '301', label: '301' },
      { code: 'CRICKET', label: 'Cricket' },
    ],
  },
  {
    id: 'BADMINTON',
    emoji: '🏸',
    label: 'Badminton',
    variants: [
      { code: 'SINGLES', label: 'Singles' },
      { code: 'DOUBLES', label: 'Doubles' },
    ],
  },
  {
    id: 'TENNIS',
    emoji: '🎾',
    label: 'Tennis',
    variants: [
      { code: 'SINGLES', label: 'Singles' },
      { code: 'DOUBLES', label: 'Doubles' },
    ],
  },
  {
    id: 'PICKLEBALL',
    emoji: '🏓',
    label: 'Pickleball',
    variants: [
      { code: 'SINGLES', label: 'Singles' },
      { code: 'DOUBLES', label: 'Doubles' },
    ],
  },
  {
    id: 'BILLIARDS',
    emoji: '🎱',
    label: 'Billiards',
    variants: [
      { code: '8_BALL', label: '8-Ball' },
      { code: '9_BALL', label: '9-Ball' },
      { code: 'SNOOKER', label: 'Snooker' },
    ],
  },
];

const SCOPES: { id: LocationScope; label: string }[] = [
  { id: 'GLOBAL', label: '🌍 Global' },
  { id: 'COUNTRY', label: '🏳️ Country' },
  { id: 'REGION', label: '🗺️ Region' },
  { id: 'CITY', label: '🏙️ City' },
  { id: 'COMMUNITY', label: '🏘️ Barangay / Area' },
];

interface LeaderboardRow {
  id: string;
  elo: number;
  peakElo: number;
  wins: number;
  losses: number;
  draws: number;
  currentStreak: number;
  user: {
    id: string;
    name: string;
    username: string;
    avatarUrl?: string | null;
    country?: string | null;
    region?: string | null;
    city?: string | null;
    community?: string | null;
  };
}

function RankingsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialGame = (searchParams.get('game')?.toUpperCase() as GameType) || 'BILLIARDS';
  const validGame = GAMES.find((g) => g.id === initialGame) ?? GAMES[5];
  const initialVariant = searchParams.get('variant')?.toUpperCase() || validGame.variants[0].code;
  const validVariant = validGame.variants.find((v) => v.code === initialVariant)?.code ?? validGame.variants[0].code;
  const initialMode = (searchParams.get('mode')?.toUpperCase() as MatchMode) === 'CASUAL' ? 'CASUAL' : 'RANKED';
  const initialScope = (searchParams.get('scope')?.toUpperCase() as LocationScope) || 'GLOBAL';

  const [game, setGame] = useState<GameType>(validGame.id);
  const [variant, setVariant] = useState<string>(validVariant);
  const [mode, setMode] = useState<MatchMode>(initialMode);
  const [scope, setScope] = useState<LocationScope>(
    SCOPES.some((s) => s.id === initialScope) ? initialScope : 'GLOBAL'
  );
  const [country, setCountry] = useState(searchParams.get('country') || 'Philippines');
  const [region, setRegion] = useState(searchParams.get('region') || 'Metro Manila');
  const [city, setCity] = useState(searchParams.get('city') || 'Mandaluyong');
  const [community, setCommunity] = useState(searchParams.get('community') || 'Brgy. Highway Hills');

  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);

  const isPH = country.trim().toLowerCase() === 'philippines';
  const communityLabel = isPH ? 'Barangay' : 'Neighborhood / Area';

  const currentGameDef = GAMES.find((g) => g.id === game) ?? GAMES[0];
  const currentVariantDef = currentGameDef.variants.find((v) => v.code === variant) ?? currentGameDef.variants[0];

  function syncUrl(
    nextGame: GameType,
    nextVariant: string,
    nextMode: MatchMode,
    nextScope: LocationScope,
    nextCountry = country,
    nextRegion = region,
    nextCity = city,
    nextCommunity = community
  ) {
    const params = new URLSearchParams({
      game: nextGame,
      variant: nextVariant,
      mode: nextMode,
      scope: nextScope,
    });
    if (nextScope !== 'GLOBAL' && nextCountry) params.set('country', nextCountry);
    if ((nextScope === 'REGION' || nextScope === 'CITY' || nextScope === 'COMMUNITY') && nextRegion) {
      params.set('region', nextRegion);
    }
    if ((nextScope === 'CITY' || nextScope === 'COMMUNITY') && nextCity) params.set('city', nextCity);
    if (nextScope === 'COMMUNITY' && nextCommunity) params.set('community', nextCommunity);
    router.replace(`/rankings?${params.toString()}`, { scroll: false });
  }

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ game, variant, mode, scope });
    if (scope !== 'GLOBAL' && country) params.set('country', country);
    if ((scope === 'REGION' || scope === 'CITY' || scope === 'COMMUNITY') && region) params.set('region', region);
    if ((scope === 'CITY' || scope === 'COMMUNITY') && city) params.set('city', city);
    if (scope === 'COMMUNITY' && community) params.set('community', community);

    fetch(`/api/leaderboard?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setRows(d.leaderboard ?? []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [game, variant, mode, scope, country, region, city, community]);

  const scopeTitle =
    scope === 'COMMUNITY'
      ? community
      : scope === 'CITY'
      ? city
      : scope === 'REGION'
      ? region
      : scope === 'COUNTRY'
      ? country
      : 'Global';

  const inputStyle: React.CSSProperties = {
    padding: '8px 12px',
    borderRadius: 10,
    border: '1px solid #334155',
    background: '#0b1220',
    color: '#f1f5f9',
    fontSize: 13,
  };

  return (
    <main className="container" style={{ padding: '36px 24px 72px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: '0 0 6px', fontSize: 32 }}>Location Rankings</h1>
          <p style={{ margin: 0, color: '#94a3b8' }}>
            Compete for #1 in your City, Region, Country, or Global ladder.
          </p>
        </div>
        <Link href="/play" className="btn btn-primary" style={{ padding: '10px 18px' }}>
          Schedule / Record Match
        </Link>
      </div>

      {/* Location Scope Bar (MLBB-style) */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: scope === 'GLOBAL' ? 0 : 12 }}>
          {SCOPES.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setScope(s.id);
                syncUrl(game, variant, mode, s.id);
              }}
              className={`btn ${scope === s.id ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '7px 14px', fontSize: 13 }}
            >
              {s.id === 'COMMUNITY' ? `🏘️ ${communityLabel}` : s.label}
            </button>
          ))}
        </div>

        {scope !== 'GLOBAL' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <input
              style={inputStyle}
              placeholder="Country (e.g. Philippines)"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                syncUrl(game, variant, mode, scope, e.target.value, region, city, community);
              }}
            />
            {(scope === 'REGION' || scope === 'CITY' || scope === 'COMMUNITY') && (
              <input
                style={inputStyle}
                placeholder="Region (e.g. Metro Manila)"
                value={region}
                onChange={(e) => {
                  setRegion(e.target.value);
                  syncUrl(game, variant, mode, scope, country, e.target.value, city, community);
                }}
              />
            )}
            {(scope === 'CITY' || scope === 'COMMUNITY') && (
              <input
                style={inputStyle}
                placeholder="City (e.g. Mandaluyong)"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  syncUrl(game, variant, mode, scope, country, region, e.target.value, community);
                }}
              />
            )}
            {scope === 'COMMUNITY' && (
              <input
                style={inputStyle}
                placeholder={`${communityLabel} (e.g. Brgy. Highway Hills)`}
                value={community}
                onChange={(e) => {
                  setCommunity(e.target.value);
                  syncUrl(game, variant, mode, scope, country, region, city, e.target.value);
                }}
              />
            )}
          </div>
        )}
      </div>

      {/* Game Selector */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {GAMES.map((g) => (
          <button
            key={g.id}
            onClick={() => {
              setGame(g.id);
              setVariant(g.variants[0].code);
              syncUrl(g.id, g.variants[0].code, mode, scope);
            }}
            className={`btn ${game === g.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '8px 14px', fontSize: 14 }}
          >
            {g.emoji} {g.label}
          </button>
        ))}
      </div>

      {/* Variant & Mode Selectors */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 24 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {currentGameDef.variants.map((v) => (
            <button
              key={v.code}
              onClick={() => {
                setVariant(v.code);
                syncUrl(game, v.code, mode, scope);
              }}
              className={`btn ${variant === v.code ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 12px', fontSize: 13 }}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {(['RANKED', 'CASUAL'] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                syncUrl(game, variant, m, scope);
              }}
              className={`btn ${mode === m ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 12px', fontSize: 13 }}
            >
              {m === 'RANKED' ? 'Ranked' : 'Casual'}
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: 20 }}>
          {currentGameDef.emoji} {scopeTitle} • {currentGameDef.label} {currentVariantDef.label} (
          {mode === 'RANKED' ? 'Ranked' : 'Casual'})
        </h2>

        {loading ? (
          <p style={{ color: '#94a3b8' }}>Loading rankings...</p>
        ) : rows.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>
            No players ranked in {scopeTitle} for this variant yet. Play a match to claim #1!
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #1e293b', color: '#94a3b8' }}>
                  <th style={{ padding: '12px 8px' }}>Rank</th>
                  <th style={{ padding: '12px 8px' }}>Player</th>
                  <th style={{ padding: '12px 8px' }}>Location</th>
                  <th style={{ padding: '12px 8px' }}>W-L-D</th>
                  <th style={{ padding: '12px 8px' }}>Win %</th>
                  <th style={{ padding: '12px 8px' }}>Streak</th>
                  <th style={{ padding: '12px 8px' }}>Elo</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => {
                  const total = row.wins + row.losses + row.draws;
                  const winPct = total > 0 ? Math.round((row.wins / total) * 100) : 0;
                  const loc = [row.user.community, row.user.city, row.user.region].filter(Boolean).join(', ');
                  return (
                    <tr key={row.id} style={{ borderBottom: '1px solid #1e293b' }}>
                      <td style={{ padding: '12px 8px', fontWeight: 700, color: i < 3 ? '#38bdf8' : '#f1f5f9' }}>
                        #{i + 1}
                      </td>
                      <td style={{ padding: '12px 8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          {row.user.avatarUrl ? (
                            <img
                              src={row.user.avatarUrl}
                              alt={row.user.name}
                              style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 32,
                                height: 32,
                                borderRadius: '50%',
                                background: '#1e293b',
                                color: '#38bdf8',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: 13,
                              }}
                            >
                              {row.user.name.slice(0, 1).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <strong>{row.user.name}</strong>{' '}
                            <span style={{ color: '#94a3b8' }}>@{row.user.username}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '12px 8px', color: '#94a3b8' }}>{loc || '—'}</td>
                      <td style={{ padding: '12px 8px' }}>
                        {row.wins}-{row.losses}-{row.draws}
                      </td>
                      <td style={{ padding: '12px 8px' }}>{winPct}%</td>
                      <td style={{ padding: '12px 8px' }}>{row.currentStreak > 0 ? `🔥 ${row.currentStreak}` : '—'}</td>
                      <td style={{ padding: '12px 8px', fontWeight: 800, color: '#38bdf8' }}>{row.elo}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

export default function RankingsPage() {
  return (
    <>
      <header className="nav">
        <div className="container nav-inner">
          <Link href="/" className="brand">
            <span className="brand-badge">🏆</span>
            <span>MatchRank</span>
          </Link>
          <nav className="nav-links">
            <Link href="/">Home</Link>
            <Link href="/rankings" style={{ color: '#38bdf8', fontWeight: 600 }}>
              Rankings
            </Link>
            <Link href="/venues">Venues Map</Link>
            <Link href="/play">Web App</Link>
            <Link href="/api-docs">API Docs</Link>
          </nav>
        </div>
      </header>
      <Suspense fallback={<div className="container" style={{ padding: '48px 24px', color: '#94a3b8' }}>Loading...</div>}>
        <RankingsContent />
      </Suspense>
    </>
  );
}
