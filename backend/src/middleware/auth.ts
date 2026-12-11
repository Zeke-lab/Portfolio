import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { createHash } from "node:crypto";
import { db } from "../db/client.js";
import { isPasswordHash } from "../security/password.js";

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret === "portfolio-admin-secret") {
    throw new Error("JWT_SECRET must be configured with at least 32 random characters.");
  }
  return secret;
}

export type AuthJwtPayload = {
  sub: string;
  email: string;
  role: string;
  credentialVersion: string;
};

export function credentialVersion(passwordHash: string) {
  return createHash("sha256").update(passwordHash).digest("hex");
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthJwtPayload;
    }
  }
}

export function signToken(payload: AuthJwtPayload) {
  if (payload.role !== "admin") throw new Error("Admin role required");
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: "HS256", expiresIn: "8h", issuer: "portfolio-api", audience: "portfolio-admin",
  });
}

export function verifyToken(token: string) {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"], issuer: "portfolio-api", audience: "portfolio-admin",
  });
  if (typeof payload === "string" || typeof payload.sub !== "string" || !payload.sub
    || typeof payload.email !== "string" || payload.role !== "admin"
    || typeof payload.credentialVersion !== "string") {
    throw new Error("Invalid admin token");
  }
  return payload as AuthJwtPayload;
}

export async function requireAdmin(request: Request, response: Response, next: NextFunction) {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    response.status(401).json({ error: "Authentication required" });
    return;
  }

  try {
    const token = authHeader.replace("Bearer ", "");
    const payload = verifyToken(token);
    const user = await db.user.findUnique({ where: { id: payload.sub } });
    if (!user || user.role !== "admin" || user.email !== payload.email || !isPasswordHash(user.password)
      || credentialVersion(user.password) !== payload.credentialVersion) {
      response.status(401).json({ error: "Invalid or expired token" });
      return;
    }
    request.user = payload;
    next();
  } catch {
    response.status(401).json({ error: "Invalid or expired token" });
  }
}
