import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "./config";

export type AuthUser = { id: string; role: "PATIENT" | "NURSE" | "ADMIN" };
declare global { namespace Express { interface Request { auth?: AuthUser } } }

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ error: "UNAUTHORIZED" });
  try {
    req.auth = jwt.verify(header.slice(7), env.JWT_ACCESS_SECRET) as AuthUser;
    next();
  } catch { return res.status(401).json({ error: "INVALID_OR_EXPIRED_TOKEN" }); }
}
export function allowRoles(...roles: AuthUser["role"][]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth || !roles.includes(req.auth.role)) return res.status(403).json({ error: "FORBIDDEN" });
    next();
  };
}
