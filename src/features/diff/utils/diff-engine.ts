import type { DiffChange, DiffStats, DiffPreset } from "../types";

/**
 * Computes line-by-line diff using Longest Common Subsequence (LCS)
 */
export function computeLineDiff(
  originalText: string,
  modifiedText: string,
  options: { ignoreWhitespace?: boolean } = {},
): { changes: DiffChange[]; stats: DiffStats } {
  const leftLines = originalText.split(/\r?\n/);
  const rightLines = modifiedText.split(/\r?\n/);

  const normalize = (line: string) =>
    options.ignoreWhitespace ? line.trim() : line;

  const n = leftLines.length;
  const m = rightLines.length;

  // Build LCS DP matrix
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array(m + 1).fill(0),
  );

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (normalize(leftLines[i - 1]) === normalize(rightLines[j - 1])) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Backtrack to construct diff
  const rawDiff: Array<{
    type: "unchanged" | "removed" | "added";
    left?: { line: number; text: string };
    right?: { line: number; text: string };
  }> = [];

  let i = n;
  let j = m;

  while (i > 0 || j > 0) {
    if (
      i > 0 &&
      j > 0 &&
      normalize(leftLines[i - 1]) === normalize(rightLines[j - 1])
    ) {
      rawDiff.unshift({
        type: "unchanged",
        left: { line: i, text: leftLines[i - 1] },
        right: { line: j, text: rightLines[j - 1] },
      });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      rawDiff.unshift({
        type: "added",
        right: { line: j, text: rightLines[j - 1] },
      });
      j--;
    } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
      rawDiff.unshift({
        type: "removed",
        left: { line: i, text: leftLines[i - 1] },
      });
      i--;
    }
  }

  // Group into unified / split line changes
  const changes: DiffChange[] = [];
  let additions = 0;
  let deletions = 0;
  let unchanged = 0;
  let modifications = 0;

  for (let idx = 0; idx < rawDiff.length; idx++) {
    const item = rawDiff[idx];

    // Check if adjacent removed followed by added -> classify as modification
    if (
      item.type === "removed" &&
      idx + 1 < rawDiff.length &&
      rawDiff[idx + 1].type === "added"
    ) {
      const nextItem = rawDiff[idx + 1];
      changes.push({
        type: "modified",
        leftLineNumber: item.left?.line,
        rightLineNumber: nextItem.right?.line,
        leftContent: item.left?.text,
        rightContent: nextItem.right?.text,
      });
      modifications++;
      idx++; // skip next item as consumed
    } else if (item.type === "unchanged") {
      changes.push({
        type: "unchanged",
        leftLineNumber: item.left?.line,
        rightLineNumber: item.right?.line,
        leftContent: item.left?.text,
        rightContent: item.right?.text,
      });
      unchanged++;
    } else if (item.type === "added") {
      changes.push({
        type: "added",
        rightLineNumber: item.right?.line,
        rightContent: item.right?.text,
      });
      additions++;
    } else if (item.type === "removed") {
      changes.push({
        type: "removed",
        leftLineNumber: item.left?.line,
        leftContent: item.left?.text,
      });
      deletions++;
    }
  }

  const totalLines = n + m;
  const lcsLength = dp[n][m];
  const similarityPercentage =
    totalLines === 0
      ? 100
      : Math.round(((2 * lcsLength) / totalLines) * 100);

  return {
    changes,
    stats: {
      additions,
      deletions,
      modifications,
      unchanged,
      similarityPercentage,
    },
  };
}

export function formatIfJson(text: string): string {
  if (!text.trim()) return text;
  try {
    const parsed = JSON.parse(text);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return text;
  }
}

export const SAMPLE_DIFF_PRESETS: DiffPreset[] = [];
