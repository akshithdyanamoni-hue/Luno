import { Prisma, PrismaClient } from "@prisma/client";
import type { Request, Response } from "express";

import { createAccessToken, generateRefreshTokenPair } from "../utils/auth";

import { prisma } from "../config/prisma";
import { setRefreshCookie } from "../utils/cookies";

const REFRESH_DAYS = Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS || 30);

if (!Number.isInteger(REFRESH_DAYS) || REFRESH_DAYS < 1 || REFRESH_DAYS > 90) {
  throw new Error("REFRESH_TOKEN_EXPIRES_DAYS must be between 1 and 90");
}

type DatabaseClient = PrismaClient | Prisma.TransactionClient;

export async function createSession(
  userId: string,
  db: DatabaseClient = prisma,
) {
  const { token, tokenHash } = generateRefreshTokenPair();

  const expiresAt = new Date(Date.now() + REFRESH_DAYS * 24 * 60 * 60 * 1000);

  await db.refreshToken.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
    },
  });

  return {
    refreshToken: token,
    expiresAt,
    accessToken: createAccessToken(userId),
  };
}

export function sendAuthResponse(
  req: Request,
  res: Response,
  session: Awaited<ReturnType<typeof createSession>>,
  user: {
    id: string;
    username: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
  },
): void {
  res.setHeader("Cache-Control", "no-store");

  if (req.get("x-luno-client") === "native") {
    res.status(200).json({
      success: true,
      message: "Authentication successful",
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      expiresAt: session.expiresAt,
      user,
    });
    return;
  }

  setRefreshCookie(res, session.refreshToken, session.expiresAt);

  res.status(200).json({
    success: true,
    message: "Authentication successful",
    accessToken: session.accessToken,
    user,
  });
}
