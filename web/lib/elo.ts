export const DEFAULT_ELO = 1200;
export const K_FACTOR_RANKED = 32;
export const K_FACTOR_CASUAL = 16;

export function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

export function calculateEloChange(
  player1Elo: number,
  player2Elo: number,
  outcome: 'PLAYER1_WIN' | 'PLAYER2_WIN' | 'DRAW',
  mode: 'RANKED' | 'CASUAL' = 'RANKED'
): { player1Delta: number; player2Delta: number } {
  const k = mode === 'RANKED' ? K_FACTOR_RANKED : K_FACTOR_CASUAL;
  const expected1 = expectedScore(player1Elo, player2Elo);
  const expected2 = expectedScore(player2Elo, player1Elo);

  const actual1 = outcome === 'PLAYER1_WIN' ? 1 : outcome === 'DRAW' ? 0.5 : 0;
  const actual2 = 1 - actual1;

  return {
    player1Delta: Math.round(k * (actual1 - expected1)),
    player2Delta: Math.round(k * (actual2 - expected2)),
  };
}
