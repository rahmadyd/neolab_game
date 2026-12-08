import { pickOne, randInt } from "@/engine/generators/rng";
import type {
  GradeGroup,
  KraepelinLane,
  KraepelinModeId,
} from "@/types/neolab";

export function getKraepelinLaneDurationSec(
  level: number,
  grade: GradeGroup | undefined
): number {
  const isSmp = grade === "smp";
  if (level <= 3) return isSmp ? 28 : 35;
  if (level <= 8) return isSmp ? 20 : 30;
  return isSmp ? 18 : 25; // Bos / Lajur Cepat
}

export function getKraepelinOpForPair(
  level: number,
  pairIndex: number
): "+" | "-" | "×" {
  if (level <= 6) return "+";
  if (level === 7) return "-";
  if (level === 8) return pairIndex % 2 === 0 ? "+" : "-";
  if (level === 9) return "×";
  // Level 10 Bos: mix +, -, ×
  const cycle: ("+" | "-" | "×")[] = ["+", "×", "-"];
  return cycle[pairIndex % cycle.length];
}

function pickDigit(level: number, mode: KraepelinModeId): number {
  const evenPoolLow = [0, 2, 4];
  const evenPoolFull = [0, 2, 4, 6, 8];
  if (mode === "genap") {
    return level <= 3 ? pickOne(evenPoolLow) : pickOne(evenPoolFull);
  }
  return level <= 3 ? randInt(0, 5) : randInt(0, 9);
}

/**
 * Generates a single vertical Kraepelin lane.
 * Pairs are worked bottom-to-top (or top-to-bottom in "balik" mode).
 */
export function generateKraepelinLane(
  laneIndex: number,
  level: number,
  mode: KraepelinModeId,
  pairCount = 26
): KraepelinLane {
  const digits: number[] = [];
  for (let i = 0; i < pairCount + 1; i++) {
    digits.push(pickDigit(level, mode));
  }

  const ops: ("+" | "-" | "×")[] = [];
  const expectedAnswers: number[] = [];

  for (let p = 0; p < pairCount; p++) {
    const op = getKraepelinOpForPair(level, p);
    ops.push(op);

    // Bottom-to-top pair: lowerIdx = digits.length - 1 - p, upperIdx = lowerIdx - 1
    // Top-to-bottom ("balik"): upperIdx = p, lowerIdx = p + 1
    const idxA = mode === "balik" ? p : digits.length - 1 - p;
    const idxB = mode === "balik" ? p + 1 : digits.length - 2 - p;
    const a = digits[idxA];
    const b = digits[idxB];

    if (op === "+") {
      expectedAnswers.push((a + b) % 10);
    } else if (op === "-") {
      expectedAnswers.push(Math.abs(a - b) % 10);
    } else {
      expectedAnswers.push((a * b) % 10);
    }
  }

  return {
    laneIndex,
    digits,
    ops,
    expectedAnswers,
  };
}

/**
 * Computes stability label & whether final lanes dipped compared to earlier lanes.
 */
export function analyzeKraepelinCurve(laneCorrectCounts: number[]): {
  stabilityLabel: "Sangat Stabil" | "Makin Ngebut" | "Perlu Tarik Napas";
  bestLaneNumber: number;
  bestLaneCorrect: number;
  endLaneDropped: boolean;
} {
  if (laneCorrectCounts.length === 0) {
    return {
      stabilityLabel: "Sangat Stabil",
      bestLaneNumber: 1,
      bestLaneCorrect: 0,
      endLaneDropped: false,
    };
  }

  let bestIdx = 0;
  for (let i = 1; i < laneCorrectCounts.length; i++) {
    if (laneCorrectCounts[i] > laneCorrectCounts[bestIdx]) {
      bestIdx = i;
    }
  }

  const mid = Math.max(1, Math.floor(laneCorrectCounts.length / 2));
  const firstHalfAvg =
    laneCorrectCounts.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
  const secondHalfSlice = laneCorrectCounts.slice(mid);
  const secondHalfAvg =
    secondHalfSlice.length > 0
      ? secondHalfSlice.reduce((a, b) => a + b, 0) / secondHalfSlice.length
      : firstHalfAvg;

  const lastVal = laneCorrectCounts[laneCorrectCounts.length - 1];
  const endLaneDropped =
    laneCorrectCounts.length >= 3 &&
    lastVal < Math.max(1, firstHalfAvg - 2.5);

  const minVal = Math.min(...laneCorrectCounts);
  const maxVal = Math.max(...laneCorrectCounts);

  let stabilityLabel: "Sangat Stabil" | "Makin Ngebut" | "Perlu Tarik Napas" =
    "Sangat Stabil";
  if (secondHalfAvg >= firstHalfAvg + 1.5) {
    stabilityLabel = "Makin Ngebut";
  } else if (endLaneDropped || maxVal - minVal >= 6) {
    stabilityLabel = "Perlu Tarik Napas";
  }

  return {
    stabilityLabel,
    bestLaneNumber: bestIdx + 1,
    bestLaneCorrect: laneCorrectCounts[bestIdx],
    endLaneDropped,
  };
}
