import type { RequestHandler } from "express";

import { allowedOrigins } from "../config/cors";

export const csrfProtection: RequestHandler = (req, res, next) => {
  if (req.get("x-luno-client") === "native") {
    next();
    return;
  }

  const origin = req.get("origin");
  const hasTrustedOrigin = origin !== undefined && allowedOrigins.includes(origin);
  const hasProtectionHeader = req.get("x-csrf-protection") === "1";

  if (!hasTrustedOrigin || !hasProtectionHeader) {
    res.status(403).json({
      success: false,
      message: "CSRF validation failed",
    });
    return;
  }

  next();
};
