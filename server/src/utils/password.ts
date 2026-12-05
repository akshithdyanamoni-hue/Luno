import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;
const MAX_BCRYPT_PASSWORD_BYTES = 72;

function assertBcryptPasswordLength(password: string): void {
  if (Buffer.byteLength(password, 'utf8') > MAX_BCRYPT_PASSWORD_BYTES) {
    throw new RangeError('Password must be 72 UTF-8 bytes or fewer.');
  }
}

/**
 * Convert a plain-text password into a bcrypt hash.
 */
export async function hashPassword(password: string): Promise<string> {
  assertBcryptPasswordLength(password);
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compare a submitted password against a stored hash.
 */
export async function comparePassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  assertBcryptPasswordLength(password);
  return bcrypt.compare(password, passwordHash);
}
