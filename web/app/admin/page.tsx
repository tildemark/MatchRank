'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface AdminOverview {
  stats: {
    userCount: number;
    matchCount: number;
    venueCount: number;
    tournamentCount: number;
  };
  users: { id: string; name: string; username: string; role: 'USER' | 'ADMIN'; createdAt: string }[];
  matches: {
    id: string;
    game: string;
    variant: string;
    mode: string;
    status: string;
    scoreSummary: string | null;
    player1: { name: string; username: string };
    player2: { name: string; username: string };
  }[];
  venues: { id: string; name: string; address: string; courts: { id: string; name: string; status: string }[] }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadOverview() {
    setError(null);
    const res = await fetch('/api/admin/overview');
    if (res.status === 401) {
      setError('Please sign in on the Web App (/play) with an ADMIN account to access this console.');
      return;
    }
    if (res.status === 403) {
      setError('Your account does not have ADMIN privileges.');
      return;
    }
    const json = await res.json();
    setData(json);
  }

  useEffect(() => {
    loadOverview();
  }, []);

  async function toggleRole(userId: string, currentRole: 'USER' | 'ADMIN') {
    const nextRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
    await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role: nextRole }),
    });
    loadOverview();
  }

  async function deleteMatch(matchId: string) {
    await fetch(`/api/admin/matches?id=${matchId}`, { method: 'DELETE' });
    loadOverview();
  }

  return (
    <>
      <header className="nav">
        <div className="container nav-inner">
          <Link href="/" className="brand">
            <span className="brand-badge">🛠️</span>
            <span>MatchRank Admin</span>
          </Link>
          <nav className="nav-links">
            <Link href="/">Home</Link>
            <Link href="/play">Web App</Link>
            <Link href="/api-docs">API Docs</Link>
          </nav>
        </div>
      </header>

      <main className="container" style={{ padding: '32px 24px 64px' }}>
        <h1 style={{ marginTop: 0 }}>Admin &amp; Maintenance Console</h1>

        {error && (
          <div className="card" style={{ borderColor: '#f87171', marginBottom: 24 }}>
            <p style={{ color: '#fca5a5', margin: '0 0 12px' }}>{error}</p>
            <Link href="/play" className="btn btn-primary">
              Go to Sign In (/play)
            </Link>
          </div>
        )}

        {data && (
          <>
            <div className="grid-3" style={{ marginBottom: 24 }}>
              <div className="card">
                <p>Total Players</p>
                <h2 style={{ margin: '6px 0 0', fontSize: 32 }}>{data.stats.userCount}</h2>
              </div>
              <div className="card">
                <p>Total Matches</p>
                <h2 style={{ margin: '6px 0 0', fontSize: 32 }}>{data.stats.matchCount}</h2>
              </div>
              <div className="card">
                <p>Venues / Tournaments</p>
                <h2 style={{ margin: '6px 0 0', fontSize: 32 }}>
                  {data.stats.venueCount} / {data.stats.tournamentCount}
                </h2>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 24 }}>
              <h2 style={{ marginTop: 0 }}>Users &amp; Roles</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #1e293b', color: '#94a3b8' }}>
                    <th style={{ padding: '10px 8px' }}>Name</th>
                    <th style={{ padding: '10px 8px' }}>Username</th>
                    <th style={{ padding: '10px 8px' }}>Role</th>
                    <th style={{ padding: '10px 8px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((u) => (
                    <tr key={u.id} style={{ borderBottom: '1px solid #1e293b' }}>
                      <td style={{ padding: '10px 8px' }}>{u.name}</td>
                      <td style={{ padding: '10px 8px', color: '#94a3b8' }}>@{u.username}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <span className="tag">{u.role}</span>
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <button
                          onClick={() => toggleRole(u.id, u.role)}
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: 12 }}
                        >
                          Switch to {u.role === 'ADMIN' ? 'USER' : 'ADMIN'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h2 style={{ marginTop: 0 }}>Recent Matches (Moderation)</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #1e293b', color: '#94a3b8' }}>
                    <th style={{ padding: '10px 8px' }}>Game / Variant</th>
                    <th style={{ padding: '10px 8px' }}>Players</th>
                    <th style={{ padding: '10px 8px' }}>Score</th>
                    <th style={{ padding: '10px 8px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.matches.map((m) => (
                    <tr key={m.id} style={{ borderBottom: '1px solid #1e293b' }}>
                      <td style={{ padding: '10px 8px' }}>
                        {m.game} ({m.variant})
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        {m.player1.name} vs {m.player2.name}
                      </td>
                      <td style={{ padding: '10px 8px', color: '#94a3b8' }}>{m.scoreSummary || m.status}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <button
                          onClick={() => deleteMatch(m.id)}
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: 12, color: '#fca5a5' }}
                        >
                          Void / Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </>
  );
}
