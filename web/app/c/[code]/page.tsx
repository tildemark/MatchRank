'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface ChallengeData {
  id: string;
  inviteCode: string;
  game: string;
  variant: string;
  mode: string;
  status: string;
  message?: string | null;
  proposedTime?: string | null;
  challenger: { id: string; name: string; username: string };
  challenged?: { id: string; name: string; username: string } | null;
  venue?: { name: string; address: string } | null;
}

export default function OpenChallengePage() {
  const params = useParams();
  const code = String(params.code || '').toUpperCase();

  const [challenge, setChallenge] = useState<ChallengeData | null>(null);
  const [me, setMe] = useState<{ id: string; name: string; username: string } | null>(null);
  const [guestName, setGuestName] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/challenges?code=${code}`).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/auth/me').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([cData, uData]) => {
        setChallenge(cData?.challenge ?? null);
        setMe(uData?.user ?? null);
      })
      .finally(() => setLoading(false));
  }, [code]);

  async function acceptAsSignedIn() {
    if (!challenge || !me) return;
    const res = await fetch('/api/challenges', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inviteCode: challenge.inviteCode, challengedId: me.id, status: 'ACCEPTED' }),
    });
    if (res.ok) {
      const data = await res.json();
      setChallenge(data.challenge);
      setStatusMsg('Challenge accepted! Game on!');
    }
  }

  async function acceptAsGuest(e: React.FormEvent) {
    e.preventDefault();
    if (!challenge || !guestName.trim()) return;
    const gRes = await fetch('/api/guests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: guestName.trim() }),
    });
    if (!gRes.ok) return;
    const { guest } = await gRes.json();

    const res = await fetch('/api/challenges', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inviteCode: challenge.inviteCode, challengedId: guest.id, status: 'ACCEPTED' }),
    });
    if (res.ok) {
      const data = await res.json();
      setChallenge(data.challenge);
      setStatusMsg(`Accepted as Guest! Save your claim code to keep your Elo later: ${guest.claimCode}`);
    }
  }

  return (
    <main className="container" style={{ maxWidth: 560, padding: '64px 24px' }}>
      <p>
        <Link href="/" style={{ color: '#38bdf8' }}>
          ← MatchRank Home
        </Link>
      </p>

      {loading ? (
        <div className="card">Loading challenge...</div>
      ) : !challenge ? (
        <div className="card">
          <h1 style={{ marginTop: 0 }}>Challenge Not Found</h1>
          <p style={{ color: '#94a3b8' }}>The invite code {code} is invalid or has expired.</p>
        </div>
      ) : (
        <div className="card">
          <div className="pill">Open Challenge • {challenge.inviteCode}</div>
          <h1 style={{ margin: '0 0 8px', fontSize: 28 }}>
            {challenge.challenger.name} challenged you!
          </h1>
          <p style={{ color: '#94a3b8', marginTop: 0 }}>
            <strong>{challenge.game}</strong> • {challenge.variant} • {challenge.mode}
          </p>
          {challenge.venue && (
            <p style={{ fontSize: 14 }}>
              📍 {challenge.venue.name} ({challenge.venue.address})
            </p>
          )}
          {challenge.message && (
            <p style={{ fontStyle: 'italic', color: '#cbd5e1' }}>&ldquo;{challenge.message}&rdquo;</p>
          )}

          {challenge.status === 'ACCEPTED' ? (
            <p style={{ color: '#34d399', fontWeight: 700 }}>
              ✅ Accepted by {challenge.challenged?.name || 'Opponent'}
            </p>
          ) : me ? (
            <button onClick={acceptAsSignedIn} className="btn btn-primary" style={{ width: '100%', marginTop: 12 }}>
              Accept Challenge as @{me.username}
            </button>
          ) : (
            <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
              <Link href="/play" className="btn btn-primary">
                Sign In to Accept
              </Link>
              <form onSubmit={acceptAsGuest} style={{ display: 'grid', gap: 10 }}>
                <input
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid #334155',
                    background: '#0b1220',
                    color: '#f1f5f9',
                  }}
                  placeholder="Or enter your name to accept as a Guest"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-secondary">
                  Accept as Guest (No Account Needed)
                </button>
              </form>
            </div>
          )}

          {statusMsg && <p style={{ color: '#34d399', marginTop: 14 }}>{statusMsg}</p>}
        </div>
      )}
    </main>
  );
}
