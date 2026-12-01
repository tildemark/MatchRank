import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MatchRank — Multi-Sport Rankings, Live Scoring & Tournaments',
  description:
    'Track per-variant Elo rankings, 1v1 and 2v2 doubles matches, live scoring, venues, and tournaments for Chess, Darts, Badminton, Tennis, Pickleball, and Billiards.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
