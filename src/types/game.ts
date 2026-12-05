export type GameCategory = 'Board Games' | 'Card Games';

export type Game = {
  id: string;
  title: string;
  description: string;
  category: GameCategory;
  emoji: string;
  accent: string;
  players: string;
};
