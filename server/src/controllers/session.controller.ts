import type { Request, Response } from "express";

import { revokeRefreshToken, rotateRefreshToken } from "../services/refresh-token.service";
import { sendAuthResponse } from "../services/auth-session.service";
import { clearRefreshCookie, REFRESH_COOKIE_NAME } from "../utils/cookies";

function getPresentedRefreshToken(req: Request): string | undefined {
  if (req.get("x-luno-client") === "native") {
    const token = req.body?.refreshToken;
    return typeof token === "string" && token.length > 0 ? token : undefined;
  }

  const token = req.cookies?.[REFRESH_COOKIE_NAME];
  return typeof token === "string" && token.length > 0 ? token : undefined;
}

export async function refresh(req: Request, res: Response): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  const token = getPresentedRefreshToken(req);

  if (!token) {
    clearRefreshCookie(res);
    res.status(401).json({
      success: false,
      message: "Refresh token is required",
    });
    return;
  }

  try {
    const result = await rotateRefreshToken(token);

    if (result.status === "SUCCESS") {
      sendAuthResponse(req, res, result.session, result.session.user);
      return;
    }

    clearRefreshCookie(res);

    if (result.status === "RACE") {
      res.status(409).json({
        success: false,
        message: "Session refresh conflicted with another request",
      });
      return;
    }

    res.status(401).json({
      success: false,
      message: "Refresh token is invalid or expired",
    });
  } catch (error) {
    console.error("Refresh error:", error);
    clearRefreshCookie(res);
    res.status(500).json({
      success: false,
      message: "Unable to refresh session",
    });
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  const token = getPresentedRefreshToken(req);

  try {
    if (token) {
      await revokeRefreshToken(token);
    }

    clearRefreshCookie(res);
    res.status(204).end();
  } catch (error) {
    console.error("Logout error:", error);
    clearRefreshCookie(res);
    res.status(500).json({
      success: false,
      message: "Unable to log out",
    });
  }
}
