// utils/scoring.js
//
// calculateScore(judgeScores, dd, rules)
//
// judgeScores = array of numbers (example: [7.5, 8.0, 7.0, 8.5, 7.5])
// dd = difficulty
// rules = selectedEvent.rules (or {}), may contain rules.sumThreeJudges boolean
//
// Logic:
//
// - 5 judges → drop 1 highest & 1 lowest → sum → * dd * 0.6
// - 7 judges → drop 2 highest & 2 lowest → sum → * dd * 0.6
//
// - 3 judges:
//      - If rules.sumThreeJudges === true → DO NOT drop → sum * dd * 0.6
//      - Else → drop highest & lowest (leaving 1) → sum * dd * 0.6
//
// - Any other judge count → fallback: SUM ALL → * dd * 0.6
//

export function calculateScore(judgeScores, dd, rules = {}) {
  if (!Array.isArray(judgeScores) || judgeScores.length === 0) return 0;

  const sorted = [...judgeScores].sort((a, b) => a - b);
  const count = sorted.length;
  let usedScores = [];

  if (count === 5) {
    // Drop 1 highest & 1 lowest
    usedScores = sorted.slice(1, -1);
  } else if (count === 7) {
    // Drop 2 highest & 2 lowest
    usedScores = sorted.slice(2, -2);
  } else if (count === 3) {
    if (rules.sumThreeJudges) {
      // SUM ALL
      usedScores = sorted;
    } else {
      // drop highest & lowest → keep middle one
      usedScores = [sorted[1]];
    }
  } else {
    // fallback
    usedScores = sorted;
  }

  const raw = usedScores.reduce((sum, v) => sum + v, 0);
  // round to two decimals
  return Math.round(raw * dd * 0.6 * 100) / 100;
}
