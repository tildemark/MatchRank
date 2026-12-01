import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy — MatchRank',
};

export default function PrivacyPolicyPage() {
  return (
    <main className="prose">
      <p>
        <Link href="/" style={{ color: '#38bdf8' }}>
          ← Back to MatchRank
        </Link>
      </p>
      <h1>Privacy Policy</h1>
      <p style={{ color: '#94a3b8' }}>Last updated: December 1, 2026</p>

      <h2>1. Information We Collect</h2>
      <p>
        When you use MatchRank, we collect the account details you provide (such as display name, username, optional
        email, and avatar), match results, Elo ratings per game and variant, tournament participation, and venue
        submissions.
      </p>

      <h2>2. How We Use Information</h2>
      <ul>
        <li>Calculate and display leaderboards, head-to-head rival statistics, and tournament brackets.</li>
        <li>Deliver match challenges and court/table assignment updates.</li>
        <li>Maintain service reliability, prevent rating abuse, and improve app performance.</li>
      </ul>

      <h2>3. Public Information</h2>
      <p>
        Your display name, username, match history, and leaderboard ratings are visible to other MatchRank players so
        clubs and leagues can run transparent rankings.
      </p>

      <h2>4. Data Retention &amp; Deletion</h2>
      <p>
        We retain your account and match records while your account is active. You may request account deletion at any
        time by contacting support; upon deletion, your personal profile information is removed.
      </p>

      <h2>5. Contact</h2>
      <p>For privacy questions or data deletion requests, contact us at privacy@matchrank.app.</p>
    </main>
  );
}
