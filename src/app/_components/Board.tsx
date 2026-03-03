"use client";

import { memo } from "react";
import Row from "./Row";
import type { TileResult } from "@/app/_lib/types";
import { MAX_GUESSES } from "@/app/_lib/types";

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */
interface BoardProps {
  /** Array of submitted guess results */
  guesses: TileResult[][];
  /** The text currently being typed */
  currentGuess: string;
  /** Index of the row currently being revealed (flip animation) */
  revealingRow: number | null;
  /** Whether the last submitted row should bounce (win) */
  isBouncing: boolean;
  /** Whether the current input row should shake (invalid word) */
  isShaking: boolean;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
const Board = memo(function Board({
  guesses,
  currentGuess,
  revealingRow,
  isBouncing,
  isShaking,
}: BoardProps) {
  const rows = Array.from({ length: MAX_GUESSES }, (_, i) => {
    const isCurrentRow = i === guesses.length;
    const isSubmittedRow = i < guesses.length;
    const isLastGuess = i === guesses.length - 1;

    return (
      <Row
        key={i}
        guess={isSubmittedRow ? guesses[i] : undefined}
        currentInput={isCurrentRow ? currentGuess : undefined}
        isRevealing={revealingRow === i}
        isBouncing={isBouncing && isLastGuess}
        isShaking={isShaking && isCurrentRow}
        activeIndex={
          isCurrentRow && currentGuess.length > 0
            ? currentGuess.length - 1
            : undefined
        }
      />
    );
  });

  return (
    <div className="glass rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col gap-[6px] sm:gap-2 items-center">
        {rows}
      </div>
    </div>
  );
});

export default Board;
