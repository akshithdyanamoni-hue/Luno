import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { comparePassword, hashPassword } from './password.js';

describe('password utilities', () => {
  it('hashes a password and compares it with the stored hash', async () => {
    const hash = await hashPassword('Correct horse battery staple');

    assert.notEqual(hash, 'Correct horse battery staple');
    assert.equal(await comparePassword('Correct horse battery staple', hash), true);
    assert.equal(await comparePassword('incorrect password', hash), false);
  });

  it("rejects passwords longer than bcrypt's 72-byte limit", async () => {
    const oversizedPassword = `${'a'.repeat(69)}💡`;

    await assert.rejects(
      () => hashPassword(oversizedPassword),
      { name: 'RangeError' },
    );
    await assert.rejects(
      () => comparePassword(oversizedPassword, 'unused'),
      { name: 'RangeError' },
    );
  });
});
