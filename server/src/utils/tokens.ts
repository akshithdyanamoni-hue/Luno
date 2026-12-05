import crypto from "node:crypto";
import jwt from "jsonwebtoken";

function getAccessSecret(): string {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret || secret.length < 64) {
    throw new Error("JWT_ACCESS_SECRET must contain at least 64 characters");
  }
  return secret;
}

const ACCESS_SECRET = getAccessSecret();
const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || "15m";

export interface AccessTokenPayload {
  userId: string;
}

export function createAccessToken(userId: string): string {
  return jwt.sign({ userId }, ACCESS_SECRET, {
    algorithm: "HS256",
    expiresIn: ACCESS_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    issuer: "luno-api",
    audience: "luno-app",
    subject: userId,
  });
}

/**
 * Generate a cryptographically secure refresh token.
 */
export function createRefreshToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

/**
 * Hash a refresh token before storing it in PostgreSQL.
 */
export function hashRefreshToken(token: string): string {
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

/**
 * Generate a token and its database-safe hash.
 */
export function generateRefreshTokenPair() {
  const token = createRefreshToken();

  return {
    token,
    tokenHash: hashRefreshToken(token),
  };
}

/**
 * Verify an access token and extract its user identity.
 */
export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, ACCESS_SECRET, {
    algorithms: ["HS256"],
    issuer: "luno-api",
    audience: "luno-app",
  });

  if (
    typeof decoded === "string" ||
    typeof decoded.userId !== "string" ||
    decoded.sub !== decoded.userId
  ) {
    throw new Error("Invalid access token payload");
  }

  return {
    userId: decoded.userId,
  };
}
