import type { Response } from "express";
import { isValidObjectId } from "mongoose";
import { Environment } from "../models/Environment.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";

export async function getEnvironments(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    const environments = await Environment.find({ userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      environments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch environments",
    });
  }
}

export async function createEnvironment(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    const { name, variables, clientGeneratedId } = req.body;

    if (!name) {
      res.status(400).json({
        success: false,
        message: "Environment name is required",
      });
      return;
    }

    const environment = await Environment.create({
      userId,
      clientGeneratedId,
      name,
      variables: variables || [],
    });

    res.status(201).json({
      success: true,
      environment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create environment",
    });
  }
}

export async function updateEnvironment(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    const updates = req.body;

    const query = isValidObjectId(id)
      ? { $or: [{ _id: id }, { clientGeneratedId: id }], userId }
      : { clientGeneratedId: id, userId };

    const environment = await Environment.findOneAndUpdate(query, updates, {
      new: true,
    });

    if (!environment) {
      res
        .status(404)
        .json({ success: false, message: "Environment not found" });
      return;
    }

    res.status(200).json({
      success: true,
      environment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update environment",
    });
  }
}

export async function deleteEnvironment(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;

    const query = isValidObjectId(id)
      ? { $or: [{ _id: id }, { clientGeneratedId: id }], userId }
      : { clientGeneratedId: id, userId };

    const result = await Environment.findOneAndDelete(query);

    if (!result) {
      res
        .status(404)
        .json({ success: false, message: "Environment not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Environment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete environment",
    });
  }
}

/**
 * Bulk sync environments from client to MongoDB
 */
export async function syncEnvironments(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    const { environments } = req.body;

    if (!Array.isArray(environments)) {
      res
        .status(400)
        .json({ success: false, message: "Environments must be an array" });
      return;
    }

    await Environment.deleteMany({ userId });

    const docsToInsert = environments.map((env) => ({
      userId,
      clientGeneratedId: env.id,
      name: env.name,
      variables: env.variables || [],
    }));

    const inserted =
      docsToInsert.length > 0
        ? await Environment.insertMany(docsToInsert)
        : [];

    res.status(200).json({
      success: true,
      message: "Environments synchronized with MongoDB",
      environments: inserted,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to sync environments",
    });
  }
}
