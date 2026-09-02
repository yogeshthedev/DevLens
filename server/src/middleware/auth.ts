import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

export function verifyToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Authorization token missing or invalid",
    });
    return;
  }

  const token = authHeader.split(" ")[1];
  const secret =
    process.env.JWT_SECRET || "devlens_super_secret_jwt_key_2026";

  try {
    const decoded = jwt.verify(token, secret) as {
      id: string;
      email: string;
    };
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Session expired or token invalid. Please log in again.",
    });
  }
}
