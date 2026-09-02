import type { HttpRequest } from "../request-builder/types";

export type SavedRequest = {
  id: string;
  name: string;
  description?: string;
  request: HttpRequest;
  createdAt: number;
  updatedAt: number;
};

export type CollectionFolder = {
  id: string;
  name: string;
  description?: string;
  requests: SavedRequest[];
  createdAt: number;
};

export type Collection = {
  id: string;
  name: string;
  description?: string;
  folders: CollectionFolder[];
  requests: SavedRequest[]; // Root-level requests
  createdAt: number;
  updatedAt: number;
};
