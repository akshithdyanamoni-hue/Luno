import "dotenv/config";

import {
  hashPassword,
  comparePassword,
  createAccessToken,
  verifyAccessToken,
  generateRefreshTokenPair,
  hashRefreshToken,
} from "./utils/auth";

async function main() {
  console.log("\n--- LUNO AUTH UTILITY TESTS ---\n");

  const password = "LunoTestPassword123!";
  const passwordHash = await hashPassword(password);

  if (passwordHash === password) {
    throw new Error("Password was not hashed!");
  }
  console.log("PASS: Password hashing");

  if (!(await comparePassword(password, passwordHash))) {
    throw new Error("Correct password was rejected!");
  }
  console.log("PASS: Correct password verification");

  if (await comparePassword("WrongPassword123!", passwordHash)) {
    throw new Error("Incorrect password was accepted!");
  }
  console.log("PASS: Incorrect password rejection");

  const testUserId = "test-user-123";
  const accessToken = createAccessToken(testUserId);
  const payload = verifyAccessToken(accessToken);

  if (payload.userId !== testUserId) {
    throw new Error("Access token returned wrong user!");
  }
  console.log("PASS: Access token creation and verification");

  const first = generateRefreshTokenPair();
  const second = generateRefreshTokenPair();

  if (first.token === second.token) {
    throw new Error("Refresh tokens are not unique!");
  }
  console.log("PASS: Unique refresh token generation");

  if (hashRefreshToken(first.token) !== first.tokenHash) {
    throw new Error("Refresh token hash mismatch!");
  }
  console.log("PASS: Refresh token hashing");

  if (first.tokenHash === second.tokenHash) {
    throw new Error("Refresh token hashes unexpectedly match!");
  }
  console.log("PASS: Different refresh token hashes");

  let invalidTokenRejected = false;

  try {
    verifyAccessToken("this-is-not-a-valid-token");
  } catch {
    invalidTokenRejected = true;
  }

  if (!invalidTokenRejected) {
    throw new Error("Invalid access token was accepted!");
  }
  console.log("PASS: Invalid access token rejection");
  console.log("\nALL AUTH UTILITY TESTS PASSED!");
}

main().catch((error) => {
  console.error("\nAUTH UTILITY TEST FAILED:", error);
  process.exitCode = 1;
});
