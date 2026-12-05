import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";

import {
  getAuthUserSummary,
  getPublicUserProfile,
  getUserProfile,
  getUserStats,
  removeUserAvatar,
  changeUserPassword,
  deleteUserAccount,
  updateUserAvatar,
  updateUserProfile,
} from "../services/user.service";
import {
  changePasswordSchema,
  deleteAccountSchema,
  updateAvatarSchema,
  updateProfileSchema,
} from "../utils/user.validation";

export async function getMe(req: Request, res: Response): Promise<void> {
  if (!req.auth) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const user = await getAuthUserSummary(req.auth.userId);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "User account is unavailable",
      });
      return;
    }

    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Current user lookup error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load current user",
    });
  }
}

export async function getPublicProfile(
  req: Request,
  res: Response,
): Promise<void> {
  const username = req.params.username;

  if (
    typeof username !== "string" ||
    !/^[a-z0-9_]{3,20}$/.test(username)
  ) {
    res.status(400).json({
      message: "Invalid username",
    });
    return;
  }

  try {
    const user = await getPublicUserProfile(username);

    if (!user) {
      res.status(404).json({
        message: "Player not found",
      });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error("Public profile error:", error);
    res.status(500).json({
      message: "Unable to retrieve player profile",
    });
  }
}

export async function getCurrentUser(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const userId = req.auth?.userId;

    if (!userId) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    const user = await getUserProfile(userId);

    if (!user) {
      res.status(404).json({
        message: "User not found",
      });
      return;
    }

    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ user });
  } catch (error) {
    console.error("Get current user error:", error);

    res.status(500).json({
      message: "Unable to retrieve profile",
    });
  }
}

export async function getCurrentUserStats(
  req: Request,
  res: Response,
): Promise<void> {
  const userId = req.auth?.userId;

  if (!userId) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  try {
    const stats = await getUserStats(userId);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ stats });
  } catch (error) {
    console.error("Get user statistics error:", error);
    res.status(500).json({
      message: "Unable to retrieve player statistics",
    });
  }
}

export async function updateCurrentUser(
  req: Request,
  res: Response,
): Promise<void> {
  const userId = req.auth?.userId;

  if (!userId) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  const validation = updateProfileSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      message: "Invalid profile information",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const user = await updateUserProfile(userId, validation.data);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        message: "Username is already taken",
      });
      return;
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).json({
        message: "User not found",
      });
      return;
    }

    console.error("Update profile error:", error);
    res.status(500).json({
      message: "Unable to update profile",
    });
  }
}

export async function updateCurrentUserAvatar(
  req: Request,
  res: Response,
): Promise<void> {
  const userId = req.auth?.userId;

  if (!userId) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  const validation = updateAvatarSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      message: "Invalid avatar URL",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const user = await updateUserAvatar(userId, validation.data.avatarUrl);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      message: "Avatar updated successfully",
      user,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).json({
        message: "User not found",
      });
      return;
    }

    console.error("Avatar update error:", error);
    res.status(500).json({
      message: "Unable to update avatar",
    });
  }
}

export async function deleteCurrentUserAvatar(
  req: Request,
  res: Response,
): Promise<void> {
  const userId = req.auth?.userId;

  if (!userId) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  try {
    const user = await removeUserAvatar(userId);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      message: "Avatar removed successfully",
      user,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).json({
        message: "User not found",
      });
      return;
    }

    console.error("Avatar removal error:", error);
    res.status(500).json({
      message: "Unable to remove avatar",
    });
  }
}

export async function updateCurrentUserPassword(
  req: Request,
  res: Response,
): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  const userId = req.auth?.userId;

  if (!userId) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  const validation = changePasswordSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      message: "Invalid password information",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const result = await changeUserPassword(
      userId,
      validation.data.currentPassword,
      validation.data.newPassword,
    );

    if (result === "NOT_FOUND") {
      res.status(404).json({
        message: "Account not found",
      });
      return;
    }

    if (result === "INVALID_PASSWORD") {
      res.status(401).json({
        message: "Current password is incorrect",
      });
      return;
    }

    res.status(200).json({
      message:
        "Password changed successfully. Please log in again on your devices.",
    });
  } catch (error) {
    console.error("Password change error:", error);
    res.status(500).json({
      message: "Unable to change password",
    });
  }
}

export async function deleteCurrentUser(
  req: Request,
  res: Response,
): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  const userId = req.auth?.userId;

  if (!userId) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  const validation = deleteAccountSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      message: "Invalid account deletion request",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const result = await deleteUserAccount(
      userId,
      validation.data.currentPassword,
    );

    if (result === "NOT_FOUND") {
      res.status(404).json({
        message: "Account not found",
      });
      return;
    }

    if (result === "INVALID_PASSWORD") {
      res.status(401).json({
        message: "Current password is incorrect",
      });
      return;
    }

    if (result === "CONFLICT") {
      res.status(409).json({
        message: "Account changed during deletion. Please retry.",
      });
      return;
    }

    res.status(200).json({
      message: "Account deleted successfully",
    });
  } catch (error) {
    console.error("Account deletion error:", error);
    res.status(500).json({
      message: "Unable to delete account",
    });
  }
}
