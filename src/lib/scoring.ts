import type { QuestionType } from "./types";

export function evaluateAnswer(
  questionType: QuestionType,
  correctRaw: unknown,
  selectedRaw: unknown
): { isAttempted: boolean; isCorrect: boolean } {
  if (selectedRaw === null || selectedRaw === undefined || selectedRaw === "") {
    return { isAttempted: false, isCorrect: false };
  }

  if (Array.isArray(selectedRaw) && selectedRaw.length === 0) {
    return { isAttempted: false, isCorrect: false };
  }

  if (
    typeof selectedRaw === "object" &&
    !Array.isArray(selectedRaw) &&
    Object.keys(selectedRaw as Record<string, unknown>).length === 0
  ) {
    return { isAttempted: false, isCorrect: false };
  }

  if (questionType === "numerical") {
    const expected = Number(correctRaw);
    const actual = Number(selectedRaw);
    if (Number.isNaN(actual)) {
      return { isAttempted: true, isCorrect: false };
    }
    return { isAttempted: true, isCorrect: Math.abs(expected - actual) <= 0.01 };
  }

  if (questionType === "mcq_multi") {
    const expectedArr = Array.isArray(correctRaw) ? [...correctRaw].map(String).sort() : [];
    const actualArr = Array.isArray(selectedRaw) ? [...selectedRaw].map(String).sort() : [];
    const match =
      expectedArr.length === actualArr.length &&
      expectedArr.every((val, idx) => val === actualArr[idx]);
    return { isAttempted: true, isCorrect: match };
  }

  if (questionType === "match") {
    const expectedObj =
      typeof correctRaw === "object" && correctRaw !== null
        ? (correctRaw as Record<string, string>)
        : {};
    const actualObj =
      typeof selectedRaw === "object" && selectedRaw !== null
        ? (selectedRaw as Record<string, string>)
        : {};
    const keys = Object.keys(expectedObj);
    if (keys.length === 0) return { isAttempted: true, isCorrect: false };
    const match = keys.every(
      (k) => String(actualObj[k] || "").trim() === String(expectedObj[k]).trim()
    );
    return { isAttempted: true, isCorrect: match };
  }

  // mcq_single, true_false, passage, image
  const expectedStr = String(correctRaw).trim().toLowerCase();
  const actualStr = String(selectedRaw).trim().toLowerCase();
  return { isAttempted: true, isCorrect: expectedStr === actualStr };
}

export function computePercentile(
  userScore: number,
  allComparableScores: number[]
): { rank: number; totalParticipants: number; percentile: number | null } {
  const total = allComparableScores.length;
  if (total === 0) {
    return { rank: 1, totalParticipants: 1, percentile: null };
  }
  const sortedDesc = [...allComparableScores].sort((a, b) => b - a);
  const rank = sortedDesc.findIndex((s) => userScore >= s) + 1 || total;
  // Require >= 3 comparable attempts before publishing a percentile figure
  if (total < 3) {
    return { rank, totalParticipants: total, percentile: null };
  }
  const belowOrEqual = sortedDesc.filter((s) => s <= userScore).length;
  const percentile = Number(((belowOrEqual / total) * 100).toFixed(1));
  return { rank, totalParticipants: total, percentile };
}
