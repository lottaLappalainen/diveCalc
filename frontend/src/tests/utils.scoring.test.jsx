// frontend/src/utils/scoring.test.js
import { calculateScore } from "../utils/scoring";

describe("calculateScore", () => {
  // -----------------------
  // Edge Cases
  // -----------------------
  test("returns 0 for empty judgeScores array", () => {
    expect(calculateScore([], 2)).toBe(0);
  });

  test("returns 0 for non-array input", () => {
    expect(calculateScore(null, 2)).toBe(0);
    expect(calculateScore(undefined, 2)).toBe(0);
    expect(calculateScore("invalid", 2)).toBe(0);
  });

  // -----------------------
  // 3 judges
  // -----------------------
  test("3 judges with sumThreeJudges = true sums all", () => {
    const scores = [7, 8, 9];
    const dd = 2;
    const rules = { sumThreeJudges: true };
    // sum all = 24 * dd * 0.6 = 24 * 2 * 0.6 = 28.8
    expect(calculateScore(scores, dd, rules)).toBe(28.8);
  });

  test("3 judges with sumThreeJudges = false drops highest & lowest", () => {
    const scores = [7, 8, 9];
    const dd = 2;
    const rules = { sumThreeJudges: false };
    // middle score = 8 * 2 * 0.6 = 9.6
    expect(calculateScore(scores, dd, rules)).toBe(9.6);
  });

  test("3 judges with no rules object defaults to dropping highest & lowest", () => {
    const scores = [5, 6, 7];
    const dd = 1.5;
    // middle score = 6 * 1.5 * 0.6 = 5.4
    expect(calculateScore(scores, dd)).toBe(5.4);
  });

  // -----------------------
  // 5 judges
  // -----------------------
  test("5 judges drops highest & lowest", () => {
    const scores = [6, 7, 8, 9, 10]; // sorted: [6,7,8,9,10]
    const dd = 2;
    // drop 6 and 10 → sum 7+8+9 = 24 → 24*2*0.6 = 28.8
    expect(calculateScore(scores, dd)).toBe(28.8);
  });

  // -----------------------
  // 7 judges
  // -----------------------
  test("7 judges drops 2 highest & 2 lowest", () => {
    const scores = [5, 6, 7, 8, 9, 10, 11]; // sorted [5..11]
    const dd = 2;
    // drop 5,6,10,11 → sum 7+8+9=24 → 24*2*0.6=28.8
    expect(calculateScore(scores, dd)).toBe(28.8);
  });

  // -----------------------
  // Fallback cases (other judge counts)
  // -----------------------
  test("4 judges sums all (fallback)", () => {
    const scores = [5, 6, 7, 8]; // sum=26
    const dd = 1.5;
    // 26*1.5*0.6 = 23.4
    expect(calculateScore(scores, dd)).toBe(23.4);
  });

  test("8 judges sums all (fallback)", () => {
    const scores = [1, 2, 3, 4, 5, 6, 7, 8]; // sum=36
    const dd = 1.2;
    // 36*1.2*0.6=25.92
    expect(calculateScore(scores, dd)).toBe(25.92);
  });

  // -----------------------
  // Random decimal scores
  // -----------------------
  test("handles decimal scores correctly", () => {
    const scores = [7.5, 8.0, 7.0, 8.5, 7.5]; // 5 judges → drop 7.0 & 8.5? sorted: [7,7.5,7.5,8,8.5] → drop 7 & 8.5 → [7.5,7.5,8]
    const dd = 2.1;
    // sum = 7.5+7.5+8=23 → 23*2.1*0.6 = 28.98
    expect(calculateScore(scores, dd)).toBeCloseTo(28.98);
  });
});
