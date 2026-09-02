import type { HttpRequest, RequestResponse } from "../request-builder/types";

export type HistoryEntry = {
  id: string;
  timestamp: number;
  request: HttpRequest;
  response: RequestResponse | null;
  error: string | null;
  status: number;
  duration: number;
  size: number;
  isStarred?: boolean;
};

export type HistoryFilter = {
  search: string;
  method: string;
  statusGroup: "all" | "2xx" | "3xx" | "4xx" | "5xx" | "error";
  starredOnly: boolean;
};
