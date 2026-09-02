export type DiffViewMode = "split" | "unified";

export type DiffLineType = "added" | "removed" | "modified" | "unchanged" | "empty";

export type DiffChange = {
  type: DiffLineType;
  leftLineNumber?: number;
  rightLineNumber?: number;
  leftContent?: string;
  rightContent?: string;
};

export type DiffStats = {
  additions: number;
  deletions: number;
  modifications: number;
  unchanged: number;
  similarityPercentage: number;
};

export type DiffPreset = {
  id: string;
  name: string;
  description: string;
  leftTitle: string;
  rightTitle: string;
  left: string;
  right: string;
};
