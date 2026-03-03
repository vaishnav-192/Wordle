"use client";

import { memo } from "react";
import type { GameStatus } from "@/app/_lib/types";

/* ------------------------------------------------------------------ */
/*  Toast                                                              */
/* ------------------------------------------------------------------ */
interface ToastProps {
  message: string;
  visible: boolean;
}

const Toast = memo(function Toast({ message, visible }: ToastProps) {
  if (!visible) return null;

  return (
    <div className="fixed top-[80px] left-1/2 -translate-x-1/2 z-50 animate-toast-in">
      <div className="glass-strong rounded-xl px-5 py-3 shadow-2xl">
        <span className="text-white font-semibold text-sm">{message}</span>
      </div>
    </div>
  );
});

/* ------------------------------------------------------------------ */
/*  Game Over Modal                                                    */
/* ------------------------------------------------------------------ */
interface GameOverModalProps {
  status: GameStatus;
  answer: string | null;
  guessCount: number;
  onRestart: () => void;
}

const GameOverModal = memo(function GameOverModal({
  status,
  answer,
  guessCount,
  onRestart,
}: GameOverModalProps) {
  if (status === "playing") return null;

  const isWin = status === "won";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-md" />

      {/* Modal Card */}
      <div className="relative glass-strong rounded-3xl p-8 mx-4 max-w-sm w-full text-center shadow-2xl animate-modal-in overflow-hidden">
        {/* Decorative gradient glow */}
        <div
          className={[
            "absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl opacity-30 pointer-events-none",
            isWin
              ? "bg-emerald-500"
              : "bg-purple-500",
          ].join(" ")}
        />
        <div
          className={[
            "absolute -bottom-20 -left-20 w-40 h-40 rounded-full blur-3xl opacity-20 pointer-events-none",
            isWin
              ? "bg-teal-400"
              : "bg-indigo-500",
          ].join(" ")}
        />

        {/* Content */}
        <div className="relative z-10">
          {/* Emoji */}
          <div className="text-6xl mb-4">{isWin ? "🎉" : "😔"}</div>

          {/* Title */}
          <h2
            className={[
              "text-3xl font-extrabold mb-2",
              isWin
                ? "bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent"
                : "bg-gradient-to-r from-purple-300 to-indigo-200 bg-clip-text text-transparent",
            ].join(" ")}
          >
            {isWin ? "Brilliant!" : "Game Over"}
          </h2>

          {/* Message */}
          <p className="text-white/60 mb-2 text-sm">
            {isWin
              ? `You got it in ${guessCount} ${guessCount === 1 ? "guess" : "guesses"}!`
              : "Better luck next time!"}
          </p>

          {/* Answer reveal */}
          {answer && (
            <div className="mb-6">
              <p className="text-white/40 text-xs mb-1.5">The word was</p>
              <span
                className={[
                  "inline-block px-4 py-2 rounded-xl font-black text-xl uppercase tracking-[0.3em]",
                  isWin
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "bg-purple-500/20 text-purple-300 border border-purple-500/30",
                ].join(" ")}
              >
                {answer}
              </span>
            </div>
          )}

          {/* Play Again button */}
          <button
            type="button"
            onClick={onRestart}
            className={[
              "w-full py-3.5 rounded-xl font-bold text-base uppercase tracking-wider",
              "transition-all duration-200 cursor-pointer",
              "active:scale-[0.98]",
              "border",
              isWin
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white border-emerald-500/30 shadow-lg shadow-emerald-500/20"
                : "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white border-purple-500/30 shadow-lg shadow-purple-500/20",
            ].join(" ")}
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
});

export { Toast };
export default GameOverModal;
