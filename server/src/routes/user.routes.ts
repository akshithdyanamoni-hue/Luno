import { Router } from "express";

import {
  getCurrentUser,
  getCurrentUserStats,
  getPublicProfile,
  updateCurrentUser,
  updateCurrentUserAvatar,
  deleteCurrentUserAvatar,
  updateCurrentUserPassword,
  deleteCurrentUser,
} from "../controllers/user.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.get("/me", authenticate, getCurrentUser);
router.patch("/me", authenticate, updateCurrentUser);
router.put("/me/avatar", authenticate, updateCurrentUserAvatar);
router.delete("/me/avatar", authenticate, deleteCurrentUserAvatar);
router.get("/me/stats", authenticate, getCurrentUserStats);
router.patch("/me/password", authenticate, updateCurrentUserPassword);
router.delete("/me", authenticate, deleteCurrentUser);
router.get("/:username", getPublicProfile);

export default router;
