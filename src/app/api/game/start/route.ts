/**
 * POST /api/game/start
 *
 * Starts a new game:
 * 1. Picks a random common 5-letter word from the curated local list.
 * 2. Encrypts it and stores it in an HTTP-only cookie.
 * 3. Returns { gameId } to the client.
 */

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getRandomAnswer } from "@/app/_lib/words";
import { encrypt } from "@/app/_lib/crypto";
import type { StartGameResponse } from "@/app/_lib/types";

export const dynamic = "force-dynamic";

export async function POST(): Promise<NextResponse<StartGameResponse>> {
  const answer = getRandomAnswer();
  const encrypted = encrypt(answer);

  // Generate a simple unique game ID
  const gameId = `wordle-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  // Store the encrypted answer + attempt count in cookies
  const cookieStore = await cookies();

  cookieStore.set("wordle_answer", encrypted, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24, // 24 hours
  });

  cookieStore.set("wordle_game_id", gameId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  cookieStore.set("wordle_attempts", "0", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  cookieStore.set("wordle_status", "playing", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  return NextResponse.json({ gameId });
}
