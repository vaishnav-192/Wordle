"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import type {
  GameState,
  GameStatus,
  GuessResult,
  KeyboardColorMap,
  LetterState,
  TileResult,
  GuessResponse,
  StartGameResponse,
} from "@/app/_lib/types";
import { MAX_GUESSES, WORD_LENGTH } from "@/app/_lib/types";

/* ------------------------------------------------------------------ */
/*  Local storage helpers                                              */
/* ------------------------------------------------------------------ */
const STORAGE_KEY = "wordle_game_state";

function loadState(): GameState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameState;
  } catch {
    return null;
  }
}

function saveState(state: GameState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage full or unavailable — silently ignore
  }
}

function clearState(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // silently ignore
  }
}

/* ------------------------------------------------------------------ */
/*  Keyboard color map builder                                         */
/* ------------------------------------------------------------------ */
const STATE_PRIORITY: Record<LetterState, number> = {
  correct: 3,
  present: 2,
  absent: 1,
};

function buildKeyboardColors(guesses: GuessResult[]): KeyboardColorMap {
  const map: KeyboardColorMap = {};
  for (const guess of guesses) {
    for (const tile of guess) {
      const existing = map[tile.letter];
      if (!existing || STATE_PRIORITY[tile.state] > STATE_PRIORITY[existing]) {
        map[tile.letter] = tile.state;
      }
    }
  }
  return map;
}

/* ------------------------------------------------------------------ */
/*  Hook return type                                                   */
/* ------------------------------------------------------------------ */
interface UseWordleReturn {
  /** Submitted guess results */
  guesses: GuessResult[];
  /** Current text being typed */
  currentGuess: string;
  /** Overall game status */
  gameStatus: GameStatus;
  /** Revealed answer (only on win/loss) */
  answer: string | null;
  /** Letter → best color mapping for on-screen keyboard */
  keyboardColors: KeyboardColorMap;
  /** Row index currently being revealed (flip animation) */
  revealingRow: number | null;
  /** Whether the winning row should bounce */
  isBouncing: boolean;
  /** Whether the current row should shake (invalid input) */
  isShaking: boolean;
  /** Toast message to display */
  toastMessage: string;
  /** Whether the toast is visible */
  toastVisible: boolean;
  /** Whether the hook is still initializing */
  isLoading: boolean;
  /** Whether a guess is being processed */
  isSubmitting: boolean;
  /** Handle a key press from on-screen keyboard or physical keyboard */
  onKey: (key: string) => void;
  /** Restart the game */
  onRestart: () => void;
  /** Delay before showing game-over modal (ms after last flip) */
  showModal: boolean;
}

/* ------------------------------------------------------------------ */
/*  Hook                                                               */
/* ------------------------------------------------------------------ */
export function useWordle(): UseWordleReturn {
  // Core state
  const [guesses, setGuesses] = useState<GuessResult[]>([]);
  const [currentGuess, setCurrentGuess] = useState("");
  const [gameStatus, setGameStatus] = useState<GameStatus>("playing");
  const [answer, setAnswer] = useState<string | null>(null);
  const [gameId, setGameId] = useState<string>("");
  const [keyboardColors, setKeyboardColors] = useState<KeyboardColorMap>({});

  // Animation state
  const [revealingRow, setRevealingRow] = useState<number | null>(null);
  const [isBouncing, setIsBouncing] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Loading / submission state
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Ref to prevent double-initialization
  const initRef = useRef(false);

  /* ---------------------------------------------------------------- */
  /*  Toast helper                                                     */
  /* ---------------------------------------------------------------- */
  const showToast = useCallback((msg: string, durationMs = 1500) => {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), durationMs);
  }, []);

  /* ---------------------------------------------------------------- */
  /*  Start a new game via API                                         */
  /* ---------------------------------------------------------------- */
  const startNewGame = useCallback(async () => {
    setIsLoading(true);
    setGuesses([]);
    setCurrentGuess("");
    setGameStatus("playing");
    setAnswer(null);
    setKeyboardColors({});
    setRevealingRow(null);
    setIsBouncing(false);
    setIsShaking(false);
    setShowModal(false);
    clearState();

    try {
      const res = await fetch("/api/game/start", { method: "POST" });
      const data = (await res.json()) as StartGameResponse;
      setGameId(data.gameId);

      const newState: GameState = {
        gameId: data.gameId,
        guesses: [],
        status: "playing",
        currentGuess: "",
        answer: null,
        keyboardColors: {},
      };
      saveState(newState);
    } catch {
      showToast("Failed to start game. Try again.", 3000);
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  /* ---------------------------------------------------------------- */
  /*  Initialize: restore from localStorage or start fresh             */
  /* ---------------------------------------------------------------- */
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    const saved = loadState();
    if (saved && saved.status === "playing" && saved.guesses.length > 0) {
      // Restore in-progress game
      setGameId(saved.gameId);
      setGuesses(saved.guesses);
      setCurrentGuess(saved.currentGuess);
      setGameStatus(saved.status);
      setAnswer(saved.answer);
      setKeyboardColors(saved.keyboardColors);
      setIsLoading(false);
    } else {
      // Start fresh
      startNewGame();
    }
  }, [startNewGame]);

  /* ---------------------------------------------------------------- */
  /*  Persist state changes to localStorage                            */
  /* ---------------------------------------------------------------- */
  useEffect(() => {
    if (!gameId || isLoading) return;
    const state: GameState = {
      gameId,
      guesses,
      status: gameStatus,
      currentGuess,
      answer,
      keyboardColors,
    };
    saveState(state);
  }, [gameId, guesses, gameStatus, currentGuess, answer, keyboardColors, isLoading]);

  /* ---------------------------------------------------------------- */
  /*  Submit guess to API                                              */
  /* ---------------------------------------------------------------- */
  const submitGuess = useCallback(async () => {
    if (currentGuess.length !== WORD_LENGTH) {
      showToast("Not enough letters");
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 600);
      return;
    }

    if (isSubmitting || gameStatus !== "playing") return;
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/game/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guess: currentGuess }),
      });

      const data = (await res.json()) as GuessResponse & { error?: string };

      if (!res.ok || data.error) {
        showToast(data.error ?? "Invalid guess");
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 600);
        setIsSubmitting(false);
        return;
      }

      // Add the new guess result
      const newGuesses = [...guesses, data.result];
      const newRowIndex = guesses.length;

      setGuesses(newGuesses);
      setCurrentGuess("");
      setRevealingRow(newRowIndex);

      // After flip animation completes (~1500ms for 5 tiles), update colors and status
      const flipDuration = WORD_LENGTH * 300 + 300;

      setTimeout(() => {
        setRevealingRow(null);
        setKeyboardColors(buildKeyboardColors(newGuesses));

        if (data.gameStatus === "won") {
          // Play bounce animation
          setIsBouncing(true);
          setTimeout(() => {
            setIsBouncing(false);
            setGameStatus("won");
            setAnswer(data.answer);
            setShowModal(true);
          }, 1500);
        } else if (data.gameStatus === "lost") {
          setGameStatus("lost");
          setAnswer(data.answer);
          showToast(data.answer ?? "Game over", 3000);
          setTimeout(() => setShowModal(true), 2000);
        }
      }, flipDuration);
    } catch {
      showToast("Network error. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }, [currentGuess, isSubmitting, gameStatus, guesses, showToast]);

  /* ---------------------------------------------------------------- */
  /*  Key handler (unified for physical + on-screen keyboard)          */
  /* ---------------------------------------------------------------- */
  const onKey = useCallback(
    (key: string) => {
      if (
        gameStatus !== "playing" ||
        isSubmitting ||
        revealingRow !== null ||
        isLoading
      ) {
        return;
      }

      const upperKey = key.toUpperCase();

      if (upperKey === "ENTER") {
        submitGuess();
        return;
      }

      if (upperKey === "BACK" || upperKey === "BACKSPACE") {
        setCurrentGuess((prev) => prev.slice(0, -1));
        return;
      }

      // Only accept single letters a-z
      if (/^[A-Z]$/.test(upperKey) && currentGuess.length < WORD_LENGTH) {
        setCurrentGuess((prev) => prev + upperKey);
      }
    },
    [gameStatus, isSubmitting, revealingRow, isLoading, currentGuess, submitGuess]
  );

  /* ---------------------------------------------------------------- */
  /*  Physical keyboard listener                                       */
  /* ---------------------------------------------------------------- */
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Ignore if user is typing in an input/textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key;
      if (key === "Enter") {
        e.preventDefault();
        onKey("ENTER");
      } else if (key === "Backspace") {
        e.preventDefault();
        onKey("BACK");
      } else if (/^[a-zA-Z]$/.test(key)) {
        onKey(key.toUpperCase());
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onKey]);

  /* ---------------------------------------------------------------- */
  /*  Restart                                                          */
  /* ---------------------------------------------------------------- */
  const onRestart = useCallback(() => {
    startNewGame();
  }, [startNewGame]);

  return {
    guesses,
    currentGuess,
    gameStatus,
    answer,
    keyboardColors,
    revealingRow,
    isBouncing,
    isShaking,
    toastMessage,
    toastVisible,
    isLoading,
    isSubmitting,
    onKey,
    onRestart,
    showModal,
  };
}
