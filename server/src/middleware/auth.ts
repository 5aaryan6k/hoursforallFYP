import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "@prisma/client";
import { env } from "../config/env.js";
import { ForbiddenError, UnauthorizedError } from "../lib/errors.js";
import { authService, type AuthenticatedUser } from "../modules/auth/auth.service.js";

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      sessionId?: string;
    }
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const rawToken = req.cookies?.[env.COOKIE_NAME] as string | undefined;
    if (!rawToken) {
      return next(new UnauthorizedError("Authentication required"));
    }

    const sessionContext = await authService.validateSession(rawToken);
    if (!sessionContext) {
      return next(new UnauthorizedError("Session is invalid or has expired"));
    }

    req.user = sessionContext.user;
    req.sessionId = sessionContext.sessionId;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError("Authentication required"));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError("Insufficient permissions"));
    }
    next();
  };
}
