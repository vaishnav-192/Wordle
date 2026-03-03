/**
 * POST /api/game/guess
 *
 * Processes a guess:
 * 1. Reads the encrypted target word from the cookie.
 * 2. Validates the guess (5 alpha letters, in the word list).
 * 3. Evaluates the guess using frequency-map logic.
 * 4. Updates the attempt counter.
 * 5. Determines win/loss status.
 * 6. Returns tile results + game status (+ answer on game over).
 */

import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/app/_lib/crypto";
import { evaluateGuess } from "@/app/_lib/game-logic";
import { isValidWord } from "@/app/_lib/words";
import type {
  GuessRequest,
  GuessResponse,
  ErrorResponse,
  GameStatus,
} from "@/app/_lib/types";
import { MAX_GUESSES, WORD_LENGTH } from "@/app/_lib/types";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest
): Promise<NextResponse<GuessResponse | ErrorResponse>> {
  try {
    const cookieStore = await cookies();

    // Read game state from cookies
    const encryptedAnswer = cookieStore.get("wordle_answer")?.value;
    const gameStatus = cookieStore.get("wordle_status")?.value as
      | GameStatus
      | undefined;
    const attemptsStr = cookieStore.get("wordle_attempts")?.value;

    if (!encryptedAnswer || !gameStatus || !attemptsStr) {
      return NextResponse.json(
        { error: "No active game. Start a new game first." },
        { status: 400 }
      );
    }

    if (gameStatus !== "playing") {
      return NextResponse.json(
        { error: "Game is already over. Start a new game." },
        { status: 400 }
      );
    }

    // Parse the request body
    const body = (await request.json()) as GuessRequest;
    const guess = body.guess?.toUpperCase().trim();

    if (!guess) {
      return NextResponse.json(
        { error: "Guess is required." },
        { status: 400 }
      );
    }

    // Validate guess length
    if (guess.length !== WORD_LENGTH) {
      return NextResponse.json(
        { error: `Guess must be exactly ${WORD_LENGTH} letters.` },
        { status: 400 }
      );
    }

    // Validate only a-z letters
    if (!/^[A-Z]+$/.test(guess)) {
      return NextResponse.json(
        { error: "Guess must contain only letters a-z." },
        { status: 400 }
      );
    }

    // Validate against dictionary
    if (!isValidWord(guess)) {
      return NextResponse.json(
        { error: "Not in word list" },
        { status: 400 }
      );
    }

    // Decrypt the target word
    const target = decrypt(encryptedAnswer);
    const attempts = parseInt(attemptsStr, 10);
    const newAttempts = attempts + 1;

    // Evaluate the guess
    const result = evaluateGuess(guess, target);

    // Determine new game status
    const isCorrect = guess === target;
    const isLastAttempt = newAttempts >= MAX_GUESSES;
    let newStatus: GameStatus = "playing";
    let answer: string | null = null;

    if (isCorrect) {
      newStatus = "won";
      answer = target;
    } else if (isLastAttempt) {
      newStatus = "lost";
      answer = target;
    }

    // Update cookies
    cookieStore.set("wordle_attempts", newAttempts.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    cookieStore.set("wordle_status", newStatus, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return NextResponse.json({
      result,
      gameStatus: newStatus,
      answer,
    });
  } catch {
    return NextResponse.json(
      { error: "An error occurred processing the guess." },
      { status: 500 }
    );
  }
}
