'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type GameType = 'CHESS' | 'DARTS' | 'BADMINTON' | 'TENNIS' | 'PICKLEBALL' | 'BILLIARDS';
type MatchMode = 'RANKED' | 'CASUAL';

const VARIANTS: Record<GameType, { code: string; label: string; isDoubles?: boolean }[]> = {
  CHESS: [
    { code: 'BLITZ', label: 'Blitz' },
    { code: 'RAPID', label: 'Rapid' },
    { code: 'CLASSICAL', label: 'Classical' },
  ],
  DARTS: [
    { code: '501', label: '501' },
    { code: '301', label: '301' },
    { code: 'CRICKET', label: 'Cricket' },
  ],
  BADMINTON: [
    { code: 'SINGLES', label: 'Singles' },
    { code: 'DOUBLES', label: 'Doubles', isDoubles: true },
  ],
  TENNIS: [
    { code: 'SINGLES', label: 'Singles' },
    { code: 'DOUBLES', label: 'Doubles', isDoubles: true },
  ],
  PICKLEBALL: [
    { code: 'SINGLES', label: 'Singles' },
    { code: 'DOUBLES', label: 'Doubles', isDoubles: true },
  ],
  BILLIARDS: [
    { code: '8_BALL', label: '8-Ball' },
    { code: '9_BALL', label: '9-Ball' },
    { code: 'SNOOKER', label: 'Snooker' },
  ],
};

interface SessionUser {
  id: string;
  name: string;
  username: string;
  role: 'USER' | 'ADMIN';
  avatarUrl?: string | null;
}

interface LeaderboardRow {
  id: string;
  elo: number;
  wins: number;
  losses: number;
  draws: number;
  user: { id: string; name: string; username: string };
}

interface Venue {
  id: string;
  name: string;
  address: string;
  courts: { id: string; name: string; game: GameType; status: string }[];
}

export default function PlayPortalPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authForm, setAuthForm] = useState({ name: '', username: '', pin: '' });
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<'leaderboard' | 'schedule' | 'venues'>('leaderboard');
  const [game, setGame] = useState<GameType>('BILLIARDS');
  const [variant, setVariant] = useState('8_BALL');
  const [mode, setMode] = useState<MatchMode>('RANKED');

  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [matchForm, setMatchForm] = useState({
    player2Id: '',
    player1PartnerId: '',
    player2PartnerId: '',
    scheduledAt: '',
    scoreSummary: '',
    courtId: '',
  });

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch(`/api/leaderboard?game=${game}&variant=${variant}&mode=${mode}`)
      .then((r) => r.json())
      .then((d) => setLeaderboard(d.leaderboard ?? []))
      .catch(() => setLeaderboard([]));
  }, [game, variant, mode]);

  useEffect(() => {
    fetch('/api/venues')
      .then((r) => r.json())
      .then((d) => setVenues(d.venues ?? []))
      .catch(() => setVenues([]));
  }, []);

  const currentVariantDef = VARIANTS[game].find((v) => v.code === variant) ?? VARIANTS[game][0];

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const endpoint = authTab === 'login' ? '/api/auth/login' : '/api/auth/register';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(authForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Authentication failed');
      return;
    }
    setUser(data.user);
    setAuthForm({ name: '', username: '', pin: '' });
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg('Uploading profile picture...');

    // Resize to 256x256 JPEG client-side for fast, compact storage
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = async () => {
      try {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        }
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        const res = await fetch('/api/profile/avatar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ avatarUrl: dataUrl }),
        });
        const data = await res.json();
        if (res.ok && data.user) {
          setUser(data.user);
          setStatusMsg('Profile picture updated!');
        } else {
          setStatusMsg(data.error || 'Could not update profile picture.');
        }
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.src = objectUrl;
  }

  async function handleScheduleMatch(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setStatusMsg(null);
    const res = await fetch('/api/matches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        game,
        variant,
        mode,
        player1Id: user.id,
        player1PartnerId: currentVariantDef.isDoubles ? matchForm.player1PartnerId || null : null,
        player2Id: matchForm.player2Id,
        player2PartnerId: currentVariantDef.isDoubles ? matchForm.player2PartnerId || null : null,
        winnerId: matchForm.scheduledAt ? null : user.id,
        scoreSummary: matchForm.scoreSummary || undefined,
        courtId: matchForm.courtId || null,
        scheduledAt: matchForm.scheduledAt || null,
      }),
    });
    if (res.ok) {
      setStatusMsg(matchForm.scheduledAt ? 'Match scheduled!' : 'Match recorded & Elo updated!');
      setMatchForm({
        player2Id: '',
        player1PartnerId: '',
        player2PartnerId: '',
        scheduledAt: '',
        scoreSummary: '',
        courtId: '',
      });
    } else {
      setStatusMsg('Could not save match. Check player IDs and try again.');
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 10,
    border: '1px solid #334155',
    background: '#0b1220',
    color: '#f1f5f9',
    fontSize: 14,
  };

  return (
    <>
      <header className="nav">
        <div className="container nav-inner">
          <Link href="/" className="brand">
            <span className="brand-badge">🏆</span>
            <span>MatchRank Web</span>
          </Link>
          <div className="nav-links">
            <Link href="/">Home</Link>
            <Link href="/rankings">Rankings</Link>
            <Link href="/api-docs">API Docs</Link>
            {user?.role === 'ADMIN' && <Link href="/admin">Admin</Link>}
            {user ? (
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: 13 }}>
                Sign out (@{user.username})
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: '32px 24px 64px' }}>
        {!user && (
          <div className="card" style={{ maxWidth: 440, margin: '0 auto 32px' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <button
                type="button"
                className={`btn ${authTab === 'login' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1, padding: '8px 12px' }}
                onClick={() => setAuthTab('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`btn ${authTab === 'register' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1, padding: '8px 12px' }}
                onClick={() => setAuthTab('register')}
              >
                Create Account
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} style={{ display: 'grid', gap: 12 }}>
              {authTab === 'register' && (
                <input
                  style={inputStyle}
                  placeholder="Display Name"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  required
                />
              )}
              <input
                style={inputStyle}
                placeholder="Username (e.g. arivera)"
                value={authForm.username}
                onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                required
              />
              <input
                style={inputStyle}
                type="password"
                placeholder="PIN (4+ digits)"
                value={authForm.pin}
                onChange={(e) => setAuthForm({ ...authForm, pin: e.target.value })}
                required
              />
              {authError && <p style={{ color: '#f87171', margin: 0, fontSize: 13 }}>{authError}</p>}
              <button type="submit" className="btn btn-primary">
                {authTab === 'login' ? 'Sign In' : 'Register & Sign In'}
              </button>
              {authTab === 'register' && (
                <p style={{ fontSize: 12, color: '#94a3b8', margin: 0 }}>
                  Note: The first registered account automatically receives ADMIN access.
                </p>
              )}
            </form>
          </div>
        )}

        {user && (
          <div
            className="card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
              marginBottom: 20,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: '2px solid #38bdf8' }}
                />
              ) : (
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #38bdf8, #6366f1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: 20,
                    color: '#04111f',
                  }}
                >
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{user.name}</div>
                <div style={{ color: '#94a3b8', fontSize: 13 }}>@{user.username}</div>
              </div>
            </div>
            <label className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: 13 }}>
              📷 Change Photo
              <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
            </label>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
          {(['leaderboard', 'schedule', 'venues'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`btn ${tab === t ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 16px' }}
            >
              {t === 'leaderboard' ? '🏆 Leaderboard' : t === 'schedule' ? '📅 Schedule / Record Match' : '📍 Venues'}
            </button>
          ))}
        </div>

        {(tab === 'leaderboard' || tab === 'schedule') && (
          <div className="card" style={{ marginBottom: 20, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <select
              style={{ ...inputStyle, width: 'auto' }}
              value={game}
              onChange={(e) => {
                const nextGame = e.target.value as GameType;
                setGame(nextGame);
                setVariant(VARIANTS[nextGame][0].code);
              }}
            >
              {(Object.keys(VARIANTS) as GameType[]).map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>

            <select style={{ ...inputStyle, width: 'auto' }} value={variant} onChange={(e) => setVariant(e.target.value)}>
              {VARIANTS[game].map((v) => (
                <option key={v.code} value={v.code}>
                  {v.label}
                </option>
              ))}
            </select>

            <select
              style={{ ...inputStyle, width: 'auto' }}
              value={mode}
              onChange={(e) => setMode(e.target.value as MatchMode)}
            >
              <option value="RANKED">Ranked</option>
              <option value="CASUAL">Casual</option>
            </select>
          </div>
        )}

        {tab === 'leaderboard' && (
          <div className="card">
            <h2 style={{ marginTop: 0 }}>
              {game} — {currentVariantDef.label} ({mode})
            </h2>
            {leaderboard.length === 0 ? (
              <p style={{ color: '#94a3b8' }}>No ratings recorded for this variant yet.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #1e293b', color: '#94a3b8' }}>
                    <th style={{ padding: '10px 8px' }}>#</th>
                    <th style={{ padding: '10px 8px' }}>Player</th>
                    <th style={{ padding: '10px 8px' }}>W-L-D</th>
                    <th style={{ padding: '10px 8px' }}>Elo</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((row, i) => (
                    <tr key={row.id} style={{ borderBottom: '1px solid #1e293b' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{i + 1}</td>
                      <td style={{ padding: '10px 8px' }}>
                        {row.user.name} <span style={{ color: '#94a3b8' }}>@{row.user.username}</span>
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        {row.wins}-{row.losses}-{row.draws}
                      </td>
                      <td style={{ padding: '10px 8px', fontWeight: 700, color: '#38bdf8' }}>{row.elo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'schedule' && (
          <div className="card" style={{ maxWidth: 560 }}>
            <h2 style={{ marginTop: 0 }}>Schedule or Record {currentVariantDef.isDoubles ? '2v2 Doubles' : '1v1'} Match</h2>
            {!user ? (
              <p style={{ color: '#94a3b8' }}>Sign in above to schedule or record matches.</p>
            ) : (
              <form onSubmit={handleScheduleMatch} style={{ display: 'grid', gap: 12 }}>
                <input
                  style={inputStyle}
                  placeholder="Opponent User ID"
                  value={matchForm.player2Id}
                  onChange={(e) => setMatchForm({ ...matchForm, player2Id: e.target.value })}
                  required
                />
                {currentVariantDef.isDoubles && (
                  <>
                    <input
                      style={inputStyle}
                      placeholder="Your Partner User ID"
                      value={matchForm.player1PartnerId}
                      onChange={(e) => setMatchForm({ ...matchForm, player1PartnerId: e.target.value })}
                      required
                    />
                    <input
                      style={inputStyle}
                      placeholder="Opponent Partner User ID"
                      value={matchForm.player2PartnerId}
                      onChange={(e) => setMatchForm({ ...matchForm, player2PartnerId: e.target.value })}
                      required
                    />
                  </>
                )}
                <input
                  style={inputStyle}
                  type="datetime-local"
                  value={matchForm.scheduledAt}
                  onChange={(e) => setMatchForm({ ...matchForm, scheduledAt: e.target.value })}
                />
                <input
                  style={inputStyle}
                  placeholder="Score summary (leave blank if scheduling for later)"
                  value={matchForm.scoreSummary}
                  onChange={(e) => setMatchForm({ ...matchForm, scoreSummary: e.target.value })}
                />
                <button type="submit" className="btn btn-primary">
                  {matchForm.scheduledAt ? 'Schedule Match' : 'Submit Completed Match'}
                </button>
                {statusMsg && <p style={{ color: '#34d399', margin: 0 }}>{statusMsg}</p>}
              </form>
            )}
          </div>
        )}

        {tab === 'venues' && (
          <div className="grid-3">
            {venues.length === 0 ? (
              <p style={{ color: '#94a3b8' }}>No venues found in database yet.</p>
            ) : (
              venues.map((v) => (
                <div key={v.id} className="card">
                  <h3>{v.name}</h3>
                  <p>{v.address}</p>
                  <div className="variant-tags">
                    {v.courts.map((c) => (
                      <span key={c.id} className="tag">
                        {c.name} ({c.game}) • {c.status}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </>
  );
}
