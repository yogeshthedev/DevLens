import type { Response } from "express";
import { isValidObjectId } from "mongoose";
import { Collection } from "../models/Collection.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";

export async function getCollections(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    const collections = await Collection.find({ userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      collections,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to fetch collections",
    });
  }
}

export async function createCollection(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    const { name, description, folders, requests, clientGeneratedId } =
      req.body;

    if (!name) {
      res.status(400).json({
        success: false,
        message: "Collection name is required",
      });
      return;
    }

    const collection = await Collection.create({
      userId,
      clientGeneratedId,
      name,
      description: description || "",
      folders: folders || [],
      requests: requests || [],
    });

    res.status(201).json({
      success: true,
      collection,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create collection",
    });
  }
}

export async function updateCollection(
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

    const collection = await Collection.findOneAndUpdate(query, updates, {
      new: true,
    });

    if (!collection) {
      res
        .status(404)
        .json({ success: false, message: "Collection not found" });
      return;
    }

    res.status(200).json({
      success: true,
      collection,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update collection",
    });
  }
}

export async function deleteCollection(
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

    const result = await Collection.findOneAndDelete(query);

    if (!result) {
      res
        .status(404)
        .json({ success: false, message: "Collection not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Collection deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to delete collection",
    });
  }
}

/**
 * Bulk sync collections from client to MongoDB
 */
export async function syncCollections(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;
    const { collections } = req.body;

    if (!Array.isArray(collections)) {
      res
        .status(400)
        .json({ success: false, message: "Collections must be an array" });
      return;
    }

    // Replace collections for user
    await Collection.deleteMany({ userId });

    const docsToInsert = collections.map((col) => ({
      userId,
      clientGeneratedId: col.id,
      name: col.name,
      description: col.description || "",
      folders: col.folders || [],
      requests: col.requests || [],
    }));

    const inserted =
      docsToInsert.length > 0 ? await Collection.insertMany(docsToInsert) : [];

    res.status(200).json({
      success: true,
      message: "Collections synchronized with MongoDB",
      collections: inserted,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to sync collections",
    });
  }
}
