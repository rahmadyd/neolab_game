import type { AttemptRecord } from "@/types/neolab";

export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 14] as const;

/**
 * Computes 1..3 stars earned for a completed level:
 * - 1 star: finished the session (>= 1 question answered)
 * - 2 stars: accuracy >= 80%
 * - 3 stars: accuracy >= 90% AND avgTimeMs <= targetAvgMs
 */
export function computeStarsEarned(
  attempts: AttemptRecord[],
  targetAvgMs: number,
  isRelaxedMode: boolean
): number {
  if (attempts.length === 0) return 0;
  const correctCount = attempts.filter((a) => a.correct).length;
  const accuracy = (correctCount / attempts.length) * 100;
  const avgTimeMs =
    attempts.reduce((sum, a) => sum + a.timeMs, 0) / attempts.length;

  if (accuracy >= 90 && (isRelaxedMode || avgTimeMs <= targetAvgMs * 1.15)) {
    return 3;
  }
  if (accuracy >= 80) {
    return 2;
  }
  return 1;
}

/**
 * Coins reward: +2 per correct answer + star completion bonus (5 / 12 / 20).
 */
export function computeCoinsEarned(
  correctCount: number,
  starsEarned: number
): number {
  const starBonus =
    starsEarned === 3 ? 20 : starsEarned === 2 ? 12 : starsEarned === 1 ? 5 : 0;
  return correctCount * 2 + starBonus;
}

/**
 * Simple kid-friendly adaptive difficulty offset within a level:
 * - 5 correct in a row -> step up (+1, max +2)
 * - 3 wrong in a row -> step down (-1, min -2)
 */
export function evaluateKidAdaptive(
  consecutiveCorrect: number,
  consecutiveWrong: number,
  currentOffset: number
): {
  steppedUp: boolean;
  steppedDown: boolean;
  nextOffset: number;
} {
  if (consecutiveWrong >= 3) {
    return {
      steppedUp: false,
      steppedDown: true,
      nextOffset: Math.max(-2, currentOffset - 1),
    };
  }
  if (consecutiveCorrect >= 5) {
    return {
      steppedUp: true,
      steppedDown: false,
      nextOffset: Math.min(2, currentOffset + 1),
    };
  }
  return {
    steppedUp: false,
    steppedDown: false,
    nextOffset: currentOffset,
  };
}
