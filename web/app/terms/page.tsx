import Link from 'next/link';

export const metadata = {
  title: 'Terms of Service — MatchRank',
};

export default function TermsOfServicePage() {
  return (
    <main className="prose">
      <p>
        <Link href="/" style={{ color: '#38bdf8' }}>
          ← Back to MatchRank
        </Link>
      </p>
      <h1>Terms of Service</h1>
      <p style={{ color: '#94a3b8' }}>Last updated: December 1, 2026</p>

      <h2>1. Acceptance of Terms</h2>
      <p>
        By downloading or using the MatchRank Android app, website, or API, you agree to these Terms of Service.
      </p>

      <h2>2. Fair Play &amp; Rating Integrity</h2>
      <ul>
        <li>Submit accurate match results agreed upon by all participating players.</li>
        <li>Do not fabricate matches, collude to manipulate Elo ratings, or create duplicate accounts to boost rank.</li>
        <li>Respect club and venue rules when booking or occupying courts, tables, boards, or oches.</li>
      </ul>

      <h2>3. User Content</h2>
      <p>
        You are responsible for any venue descriptions, tournament names, or challenge messages you post. We reserve
        the right to remove abusive or spam content and suspend accounts that violate fair play.
      </p>

      <h2>4. Service Availability</h2>
      <p>
        MatchRank is provided &ldquo;as is&rdquo; without warranties of any kind. We may update features, scoring rules,
        or API endpoints as the platform evolves.
      </p>

      <h2>5. Contact</h2>
      <p>Questions about these terms? Reach us at support@matchrank.app.</p>
    </main>
  );
}
