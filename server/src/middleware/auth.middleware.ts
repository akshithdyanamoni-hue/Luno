import type { RequestHandler } from "express";

import { prisma } from "../config/prisma";
import {
  verifyAccessToken,
  type AccessTokenPayload,
} from "../utils/auth";

export const authenticate: RequestHandler = async (req, res, next) => {
  const authorization = req.get("authorization");
  const match = authorization?.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  let payload: AccessTokenPayload;

  try {
    payload = verifyAccessToken(match[1]);
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
    return;
  }

  try {
    const activeUser = await prisma.user.findFirst({
      where: {
        id: payload.userId,
        deletedAt: null,
      },
      select: { id: true },
    });

    if (!activeUser) {
      res.status(401).json({
        message: "Account is inactive or no longer exists",
      });
      return;
    }

    req.auth = { userId: activeUser.id };
  } catch (error) {
    console.error("Authentication status lookup error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to authenticate request",
    });
    return;
  }

  next();
};
