import type { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  console.error("[DevLens Error Handler]", err.stack || err.message);

  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
}
