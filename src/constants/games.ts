import type { Game } from '@/types/game';

export const games: Game[] = [
  {
    id: 'ludo',
    title: 'Ludo',
    description: 'Roll the dice. Own the board.',
    category: 'Board Games',
    emoji: '🎲',
    accent: '#252933',
    players: '2–4 players',
  },
  {
    id: 'uno',
    title: 'UNO',
    description: 'Play your cards right.',
    category: 'Card Games',
    emoji: '🃏',
    accent: '#30343D',
    players: '2–6 players',
  },
];
