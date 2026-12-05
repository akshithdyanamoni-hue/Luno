import { randomBytes, randomUUID } from "node:crypto";
import { MatchStatus } from "@prisma/client";

import { prisma } from "../config/prisma";
import { comparePassword, hashPassword } from "../utils/password";
import type { UpdateProfileInput } from "../utils/user.validation";

export async function getUserProfile(userId: string) {
  return prisma.user.findFirst({
    where: {
      id: userId,
      deletedAt: null,
    },
    select: {
      id: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      createdAt: true,
      updatedAt: true,
      lastSeenAt: true,
    },
  });
}

export async function getPublicUserProfile(username: string) {
  return prisma.user.findFirst({
    where: {
      username,
      deletedAt: null,
    },
    select: {
      username: true,
      displayName: true,
      avatarUrl: true,
      createdAt: true,
    },
  });
}

export async function getAuthUserSummary(userId: string) {
  return prisma.user.findFirst({
    where: {
      id: userId,
      deletedAt: null,
    },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      avatarUrl: true,
    },
  });
}

export async function updateUserProfile(
  userId: string,
  data: UpdateProfileInput,
) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.username !== undefined && { username: data.username }),
      ...(data.displayName !== undefined && {
        displayName: data.displayName,
      }),
    },
    select: {
      id: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function updateUserAvatar(userId: string, avatarUrl: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { avatarUrl },
    select: {
      id: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      updatedAt: true,
    },
  });
}

export async function removeUserAvatar(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { avatarUrl: null },
    select: {
      id: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      updatedAt: true,
    },
  });
}

export async function getUserStats(userId: string) {
  const completedMatchFilter = {
    userId,
    match: {
      is: {
        status: MatchStatus.COMPLETED,
      },
    },
  };

  const [matchesPlayed, decisiveMatches, wins, recentMatches] =
    await Promise.all([
      prisma.matchPlayer.count({
        where: completedMatchFilter,
      }),
      prisma.matchPlayer.count({
        where: {
          ...completedMatchFilter,
          match: {
            is: {
              status: MatchStatus.COMPLETED,
              winnerId: { not: null },
            },
          },
        },
      }),
      prisma.matchPlayer.count({
        where: {
          ...completedMatchFilter,
          match: {
            is: {
              status: MatchStatus.COMPLETED,
              winnerId: userId,
            },
          },
        },
      }),
      prisma.matchPlayer.findMany({
        where: completedMatchFilter,
        orderBy: { joinedAt: "desc" },
        take: 10,
        select: {
          score: true,
          placement: true,
          joinedAt: true,
          match: {
            select: {
              id: true,
              startedAt: true,
              endedAt: true,
              winnerId: true,
              game: {
                select: {
                  name: true,
                  slug: true,
                },
              },
            },
          },
        },
      }),
    ]);

  const losses = decisiveMatches - wins;
  const unresolvedResults = matchesPlayed - decisiveMatches;
  const winRate =
    decisiveMatches === 0
      ? 0
      : Number(((wins / decisiveMatches) * 100).toFixed(1));

  return {
    matchesPlayed,
    wins,
    losses,
    unresolvedResults,
    winRate,
    recentMatches: recentMatches.map((entry) => ({
      matchId: entry.match.id,
      game: entry.match.game,
      score: entry.score,
      placement: entry.placement,
      joinedAt: entry.joinedAt,
      startedAt: entry.match.startedAt,
      endedAt: entry.match.endedAt,
      result:
        entry.match.winnerId === userId
          ? "WIN"
          : entry.match.winnerId === null
            ? "UNRESOLVED"
            : "LOSS",
    })),
  };
}

export async function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      passwordHash: true,
      deletedAt: true,
    },
  });

  if (!user || user.deletedAt) {
    return "NOT_FOUND" as const;
  }

  const isPasswordValid = await comparePassword(
    currentPassword,
    user.passwordHash,
  );

  if (!isPasswordValid) {
    return "INVALID_PASSWORD" as const;
  }

  const newPasswordHash = await hashPassword(newPassword);

  return prisma.$transaction(async (tx) => {
    const updatedUser = await tx.user.updateMany({
      where: {
        id: userId,
        deletedAt: null,
        passwordHash: user.passwordHash,
      },
      data: { passwordHash: newPasswordHash },
    });

    if (updatedUser.count !== 1) {
      const activeUser = await tx.user.findFirst({
        where: { id: userId, deletedAt: null },
        select: { id: true },
      });

      return activeUser ? ("INVALID_PASSWORD" as const) : ("NOT_FOUND" as const);
    }

    await tx.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    return "SUCCESS" as const;
  });
}

export async function deleteUserAccount(
  userId: string,
  currentPassword: string,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      passwordHash: true,
      deletedAt: true,
    },
  });

  if (!user || user.deletedAt) {
    return "NOT_FOUND" as const;
  }

  const isPasswordValid = await comparePassword(
    currentPassword,
    user.passwordHash,
  );

  if (!isPasswordValid) {
    return "INVALID_PASSWORD" as const;
  }

  const deletionId = randomUUID();
  const anonymizedEmail = `deleted+${deletionId}@deleted.luno.invalid`;
  const anonymizedUsername = `deleted_${deletionId.replace(/-/g, "")}`;
  const replacementPassword = randomBytes(32).toString("hex");
  const replacementPasswordHash = await hashPassword(replacementPassword);
  const deletedAt = new Date();

  return prisma.$transaction(async (tx) => {
    const updatedUser = await tx.user.updateMany({
      where: {
        id: userId,
        deletedAt: null,
        passwordHash: user.passwordHash,
      },
      data: {
        email: anonymizedEmail,
        username: anonymizedUsername,
        displayName: "Deleted Player",
        avatarUrl: null,
        passwordHash: replacementPasswordHash,
        deletedAt,
        lastSeenAt: null,
      },
    });

    if (updatedUser.count !== 1) {
      const activeUser = await tx.user.findFirst({
        where: { id: userId, deletedAt: null },
        select: { id: true },
      });

      return activeUser ? ("CONFLICT" as const) : ("NOT_FOUND" as const);
    }

    await tx.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: deletedAt },
    });

    return "SUCCESS" as const;
  });
}
