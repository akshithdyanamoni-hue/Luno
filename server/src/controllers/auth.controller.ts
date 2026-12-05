import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";

import { prisma } from "../config/prisma";

import { comparePassword, hashPassword } from "../utils/auth";

import { loginSchema, registerSchema } from "../utils/auth.validation";

import {
    createSession,
    sendAuthResponse,
} from "../services/auth-session.service";

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid registration details",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const { email, username, displayName, password } = validation.data;

    const passwordHash = await hashPassword(password);

    // User and refresh-token record are created atomically.
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          username,
          displayName: displayName || username,
          passwordHash,
        },
        select: {
          id: true,
          email: true,
          username: true,
          displayName: true,
          avatarUrl: true,
        },
      });

      const session = await createSession(user.id, tx);

      return { user, session };
    });

    sendAuthResponse(req, res, result.session, result.user);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        success: false,
        message: "Email or username is already in use",
      });
      return;
    }

    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create account",
    });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid login details",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const { email, password } = validation.data;

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        passwordHash: true,
      },
    });

    // Use the same error for unknown email and incorrect password.
    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const isPasswordValid = await comparePassword(password, user.passwordHash);

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      const session = await createSession(user.id, tx);

      await tx.user.update({
        where: { id: user.id },
        data: { lastSeenAt: new Date() },
      });

      return session;
    });

    const safeUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
    };

    sendAuthResponse(req, res, result, safeUser);
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to log in",
    });
  }
}
