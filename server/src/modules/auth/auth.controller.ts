import type { Request, Response } from "express";
import { env } from "../../config/env.js";
import { ForbiddenError } from "../../lib/errors.js";
import { authService } from "./auth.service.js";
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from "./auth.schema.js";

function setSessionCookie(res: Response, token: string, expiresAt: Date): void {
  res.cookie(env.COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

function clearSessionCookie(res: Response): void {
  res.clearCookie(env.COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

function extractSessionMeta(req: Request) {
  return {
    userAgent: req.get("user-agent"),
    ipAddress: req.ip,
  };
}

async function ensureNotAlreadySignedIn(req: Request): Promise<void> {
  const existingToken = req.cookies?.[env.COOKIE_NAME] as string | undefined;
  if (!existingToken) return;

  const activeSession = await authService.validateSession(existingToken);
  if (activeSession) {
    throw new ForbiddenError(
      "You are already signed in. Please log out before signing in to another account."
    );
  }
}

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    await ensureNotAlreadySignedIn(req);
    const body = req.body as RegisterInput;
    const result = await authService.register(body, extractSessionMeta(req));
    setSessionCookie(res, result.sessionToken, result.expiresAt);

    res.status(201).json({
      success: true,
      data: {
        user: result.user,
        ...(result.verificationToken ? { verificationToken: result.verificationToken } : {}),
      },
    });
  },

  async login(req: Request, res: Response): Promise<void> {
    await ensureNotAlreadySignedIn(req);
    const body = req.body as LoginInput;
    const result = await authService.login(body, extractSessionMeta(req));
    setSessionCookie(res, result.sessionToken, result.expiresAt);

    res.status(200).json({
      success: true,
      data: { user: result.user },
    });
  },

  async logout(req: Request, res: Response): Promise<void> {
    if (req.sessionId) {
      await authService.logout(req.sessionId);
    }
    clearSessionCookie(res);
    res.status(200).json({
      success: true,
      data: { message: "Logged out successfully" },
    });
  },

  async logoutAll(req: Request, res: Response): Promise<void> {
    if (req.user) {
      await authService.logoutAll(req.user.id);
    }
    clearSessionCookie(res);
    res.status(200).json({
      success: true,
      data: { message: "All sessions revoked" },
    });
  },

  async me(req: Request, res: Response): Promise<void> {
    res.status(200).json({
      success: true,
      data: { user: req.user },
    });
  },

  async sessions(req: Request, res: Response): Promise<void> {
    const sessions = await authService.listSessions(req.user!.id);
    res.status(200).json({
      success: true,
      data: {
        sessions,
        currentSessionId: req.sessionId,
      },
    });
  },

  async revokeSession(req: Request, res: Response): Promise<void> {
    const sessionId = String(req.params.sessionId ?? "");
    await authService.revokeSession(req.user!.id, sessionId);
    if (sessionId === req.sessionId) {
      clearSessionCookie(res);
    }
    res.status(200).json({
      success: true,
      data: { message: "Session revoked" },
    });
  },

  async changePassword(req: Request, res: Response): Promise<void> {
    const body = req.body as ChangePasswordInput;
    await authService.changePassword(req.user!.id, body);
    clearSessionCookie(res);

    res.status(200).json({
      success: true,
      data: { message: "Password updated. Please sign in again." },
    });
  },

  async forgotPassword(req: Request, res: Response): Promise<void> {
    const body = req.body as ForgotPasswordInput;
    const result = await authService.requestPasswordReset(body);

    res.status(200).json({
      success: true,
      data: {
        message: "If an account with that email exists, a password reset link has been sent.",
        ...(result.resetToken ? { resetToken: result.resetToken } : {}),
      },
    });
  },

  async resetPassword(req: Request, res: Response): Promise<void> {
    const body = req.body as ResetPasswordInput;
    await authService.resetPassword(body);

    res.status(200).json({
      success: true,
      data: { message: "Password has been reset successfully." },
    });
  },

  async verifyEmail(req: Request, res: Response): Promise<void> {
    const body = req.body as VerifyEmailInput;
    await authService.verifyEmail(body);

    res.status(200).json({
      success: true,
      data: { message: "Email verified successfully." },
    });
  },
};
