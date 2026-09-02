import type { Response } from "express";
import { History } from "../models/History.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";

export async function getHistory(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    const history = await History.find({ userId })
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to fetch history",
    });
  }
}

export async function saveHistoryEntry(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    const {
      request,
      status,
      statusText,
      duration,
      size,
      isStarred,
      executedAt,
      clientGeneratedId,
    } = req.body;

    const entry = await History.create({
      userId,
      clientGeneratedId,
      request,
      status,
      statusText: statusText || "",
      duration: duration || 0,
      size: size || 0,
      isStarred: Boolean(isStarred),
      executedAt: executedAt || new Date().toISOString(),
    });

    res.status(201).json({
      success: true,
      entry,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to record history",
    });
  }
}

export async function clearHistory(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    await History.deleteMany({ userId });

    res.status(200).json({
      success: true,
      message: "History cleared successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to clear history",
    });
  }
}
