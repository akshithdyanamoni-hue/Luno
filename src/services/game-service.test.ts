import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getGameById, getGames } from './game-service';

describe('game catalog service', () => {
  it('returns the supported Ludo and UNO games', () => {
    assert.deepEqual(getGames().map(({ id, title }) => ({ id, title })), [
      { id: 'ludo', title: 'Ludo' },
      { id: 'uno', title: 'UNO' },
    ]);
  });

  it('looks up games by id and returns undefined for unknown ids', () => {
    assert.equal(getGameById('uno')?.title, 'UNO');
    assert.equal(getGameById('missing'), undefined);
  });
});
