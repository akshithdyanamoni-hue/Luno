import { Prisma } from "@prisma/client";

import { prisma } from "../config/prisma";
import { createAccessToken, generateRefreshTokenPair, hashRefreshToken } from "../utils/auth";

const REFRESH_DAYS = Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS || 30);

if (!Number.isInteger(REFRESH_DAYS) || REFRESH_DAYS < 1 || REFRESH_DAYS > 90) {
  throw new Error("REFRESH_TOKEN_EXPIRES_DAYS must be between 1 and 90");
}

export type AuthUser = {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
};

type RotatedSession = {
  refreshToken: string;
  expiresAt: Date;
  accessToken: string;
  user: AuthUser;
};

export type RefreshRotationResult =
  | { status: "SUCCESS"; session: RotatedSession }
  | { status: "INVALID" | "EXPIRED" | "REUSED" | "RACE" };

type TransactionClient = Prisma.TransactionClient;

async function revokeFamily(
  tx: TransactionClient,
  familyId: string,
  revokedAt: Date,
): Promise<void> {
  await tx.refreshToken.updateMany({
    where: { familyId, revokedAt: null },
    data: { revokedAt },
  });
}

export async function rotateRefreshToken(
  token: string,
): Promise<RefreshRotationResult> {
  try {
    return await prisma.$transaction(
      async (tx) => {
        const now = new Date();
        const current = await tx.refreshToken.findUnique({
          where: { tokenHash: hashRefreshToken(token) },
          select: {
            id: true,
            userId: true,
            familyId: true,
            expiresAt: true,
            revokedAt: true,
          },
        });

        if (!current) {
          return { status: "INVALID" };
        }

        if (current.revokedAt) {
          await revokeFamily(tx, current.familyId, now);
          return { status: "REUSED" };
        }

        if (current.expiresAt <= now) {
          return { status: "EXPIRED" };
        }

        const user = await tx.user.findUnique({
          where: { id: current.userId },
          select: {
            id: true,
            email: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            deletedAt: true,
          },
        });

        if (!user || user.deletedAt) {
          if (user?.deletedAt) {
            await revokeFamily(tx, current.familyId, now);
          }

          return { status: "INVALID" };
        }

        const claim = await tx.refreshToken.updateMany({
          where: {
            id: current.id,
            revokedAt: null,
            expiresAt: { gt: now },
          },
          data: { revokedAt: now },
        });

        if (claim.count !== 1) {
          const latest = await tx.refreshToken.findUnique({
            where: { id: current.id },
            select: { expiresAt: true, revokedAt: true },
          });

          if (!latest) {
            return { status: "INVALID" };
          }

          if (latest.revokedAt) {
            await revokeFamily(tx, current.familyId, now);
            return { status: "REUSED" };
          }

          if (latest.expiresAt <= now) {
            return { status: "EXPIRED" };
          }

          return { status: "RACE" };
        }

        const { token: nextToken, tokenHash } = generateRefreshTokenPair();
        const expiresAt = new Date(
          now.getTime() + REFRESH_DAYS * 24 * 60 * 60 * 1000,
        );

        await tx.refreshToken.create({
          data: {
            tokenHash,
            userId: current.userId,
            familyId: current.familyId,
            expiresAt,
          },
        });

        return {
          status: "SUCCESS",
          session: {
            refreshToken: nextToken,
            expiresAt,
            accessToken: createAccessToken(current.userId),
            user,
          },
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      return { status: "RACE" };
    }

    throw error;
  }
}

export async function revokeRefreshToken(token: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: {
      tokenHash: hashRefreshToken(token),
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });
}
