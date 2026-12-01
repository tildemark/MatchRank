import { GameType } from '@prisma/client';

export interface VariantDefinition {
  code: string;
  label: string;
  isDoubles?: boolean;
}

export const GAME_VARIANTS: Record<GameType, VariantDefinition[]> = {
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

export function defaultVariant(game: GameType): string {
  return GAME_VARIANTS[game]?.[0]?.code ?? 'DEFAULT';
}
