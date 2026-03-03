"use client";

import { useWordle } from "@/hooks/useWordle";
import Board from "@/app/_components/Board";
import Keyboard from "@/app/_components/Keyboard";
import GameOverModal from "@/app/_components/GameOverModal";
import { Toast } from "@/app/_components/GameOverModal";

/* ------------------------------------------------------------------ */
/*  Game — Client Component Wrapper                                    */
/*                                                                     */
/*  Connects the useWordle hook to all UI components.                  */
/* ------------------------------------------------------------------ */
export default function Game() {
  const {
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
  } = useWordle();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="glass rounded-2xl p-8 flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-white/20 border-t-indigo-400 rounded-full animate-spin" />
          <p className="text-white/50 text-sm font-medium">Loading game…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      {/* Toast notification */}
      <Toast message={toastMessage} visible={toastVisible} />

      {/* Game board */}
      <Board
        guesses={guesses}
        currentGuess={currentGuess}
        revealingRow={revealingRow}
        isBouncing={isBouncing}
        isShaking={isShaking}
      />

      {/* On-screen keyboard */}
      <Keyboard
        colorMap={keyboardColors}
        onKey={onKey}
        disabled={
          gameStatus !== "playing" || isSubmitting || revealingRow !== null
        }
      />

      {/* Game over modal */}
      {showModal && (
        <GameOverModal
          status={gameStatus}
          answer={answer}
          guessCount={guesses.length}
          onRestart={onRestart}
        />
      )}
    </div>
  );
}
