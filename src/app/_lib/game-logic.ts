/**
 * Core Wordle game evaluation logic.
 *
 * SERVER-ONLY — runs inside API route handlers.
 *
 * Uses a frequency-map approach to correctly handle duplicate letters.
 * Example: word = "APPLE", guess = "PAPAL"
 *   P(0): present (P exists but not at position 0 — but we must count carefully)
 *   A(1): present (A exists at position 0, not 1)
 *   P(2): correct (P is at position 2 in APPLE)
 *   A(3): absent  (only one A in APPLE, already matched)
 *   L(4): correct (L is at position 4 in APPLE)
 */

import type { TileResult, LetterState } from "./types";
import { WORD_LENGTH } from "./types";

/**
 * Evaluate a guess against the target word.
 *
 * Algorithm (two-pass):
 * 1. First pass: mark all exact matches (correct/green) and build a
 *    frequency map of remaining (unmatched) letters in the target.
 * 2. Second pass: for each non-green tile, check if the letter exists
 *    in the remaining frequency map. If yes, mark present (yellow) and
 *    decrement the count. Otherwise mark absent (gray).
 *
 * This ensures duplicate letters are handled correctly.
 */
export function evaluateGuess(
  guess: string,
  target: string
): TileResult[] {
  const guessUpper = guess.toUpperCase();
  const targetUpper = target.toUpperCase();

  if (guessUpper.length !== WORD_LENGTH || targetUpper.length !== WORD_LENGTH) {
    throw new Error(
      `Both guess and target must be ${WORD_LENGTH} letters.`
    );
  }

  // Initialize results
  const results: TileResult[] = Array.from({ length: WORD_LENGTH }, (_, i) => ({
    letter: guessUpper[i],
    state: "absent" as LetterState,
  }));

  // Build frequency map of target letters
  const targetFreq: Record<string, number> = {};
  for (const char of targetUpper) {
    targetFreq[char] = (targetFreq[char] ?? 0) + 1;
  }

  // ---- Pass 1: Mark exact matches (green) ----
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guessUpper[i] === targetUpper[i]) {
      results[i].state = "correct";
      targetFreq[guessUpper[i]]--;
    }
  }

  // ---- Pass 2: Mark present (yellow) or absent (gray) ----
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (results[i].state === "correct") continue; // already matched

    const letter = guessUpper[i];
    if (targetFreq[letter] && targetFreq[letter] > 0) {
      results[i].state = "present";
      targetFreq[letter]--;
    }
    // else: remains "absent"
  }

  return results;
}
