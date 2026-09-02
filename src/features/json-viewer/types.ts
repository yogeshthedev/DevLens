export type JsonViewerTab = "tree" | "raw" | "schema";

export type JsonStats = {
  isValid: boolean;
  sizeBytes: number;
  keyCount: number;
  depth: number;
  rootType: "object" | "array" | "primitive" | "empty";
  error: string | null;
  errorLine?: number;
  errorColumn?: number;
};

export type JsonPreset = {
  id: string;
  name: string;
  description: string;
  data: string;
};
