import { games } from '@/constants/games';

export function getGames() {
  return games;
}

export function getGameById(gameId: string) {
  return games.find((game) => game.id === gameId);
}
