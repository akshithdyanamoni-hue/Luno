import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import { login, register } from "../controllers/auth.controller";
import { logout, refresh } from "../controllers/session.controller";
import { getMe } from "../controllers/user.controller";
import { authenticate } from "../middleware/auth.middleware";
import { csrfProtection } from "../middleware/csrf.middleware";

const router = Router();

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Try again later.",
  },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Try again later.",
  },
});

const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many session requests. Try again later.",
  },
});

router.post("/register", registerLimiter, register);
router.post("/login", loginLimiter, login);
router.post("/refresh", refreshLimiter, csrfProtection, refresh);
router.post("/logout", csrfProtection, logout);
router.get("/me", authenticate, getMe);

export default router;
