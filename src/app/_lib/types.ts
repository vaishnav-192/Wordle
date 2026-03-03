/* ------------------------------------------------------------------ */
/*  Wordle Game Types                                                  */
/* ------------------------------------------------------------------ */

/** Possible states for a single letter tile after evaluation */
export type LetterState = "correct" | "present" | "absent";

/** Result for a single tile: the letter and its evaluated state */
export interface TileResult {
  letter: string;
  state: LetterState;
}

/** Overall status of the game */
export type GameStatus = "playing" | "won" | "lost";

/** A single submitted guess row (array of 5 TileResults) */
export type GuessResult = TileResult[];

/** Keyboard letter color tracking: maps each letter to its best known state */
export type KeyboardColorMap = Record<string, LetterState>;

/* ------------------------------------------------------------------ */
/*  Client-side Game State (persisted to localStorage)                 */
/* ------------------------------------------------------------------ */
export interface GameState {
  gameId: string;
  guesses: GuessResult[];
  status: GameStatus;
  currentGuess: string;
  answer: string | null; // only revealed on win/loss
  keyboardColors: KeyboardColorMap;
}

/* ------------------------------------------------------------------ */
/*  API Request / Response Types                                       */
/* ------------------------------------------------------------------ */

/** POST /api/game/start — response */
export interface StartGameResponse {
  gameId: string;
}

/** POST /api/game/guess — request body */
export interface GuessRequest {
  guess: string;
}

/** POST /api/game/guess — response body */
export interface GuessResponse {
  result: TileResult[];
  gameStatus: GameStatus;
  answer: string | null; // only returned when game is won or lost
  error?: string;
}

/** Generic API error response */
export interface ErrorResponse {
  error: string;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */
export const MAX_GUESSES = 6;
export const WORD_LENGTH = 5;
