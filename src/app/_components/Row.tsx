"use client";

import { memo } from "react";
import Tile from "./Tile";
import type { TileResult } from "@/app/_lib/types";
import { WORD_LENGTH } from "@/app/_lib/types";

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */
interface RowProps {
  /** Evaluated tiles for a submitted guess, or undefined for unsubmitted rows */
  guess?: TileResult[];
  /** The current text being typed (only for the active input row) */
  currentInput?: string;
  /** Whether this row's tiles should play the flip reveal animation */
  isRevealing: boolean;
  /** Whether this row should play the win bounce */
  isBouncing: boolean;
  /** Whether this row should shake (invalid word) */
  isShaking: boolean;
  /** Index of the most recently typed letter (for pop animation) */
  activeIndex?: number;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
const Row = memo(function Row({
  guess,
  currentInput,
  isRevealing,
  isBouncing,
  isShaking,
  activeIndex,
}: RowProps) {
  const tiles = Array.from({ length: WORD_LENGTH }, (_, i) => {
    if (guess) {
      // Submitted row — show evaluated tiles
      return (
        <Tile
          key={i}
          letter={guess[i].letter}
          state={guess[i].state}
          position={i}
          isRevealing={isRevealing}
          isBouncing={isBouncing}
          isActive={false}
        />
      );
    }

    // Unsubmitted row — show current input or empty
    const letter = currentInput?.[i] ?? "";
    return (
      <Tile
        key={i}
        letter={letter}
        position={i}
        isRevealing={false}
        isBouncing={false}
        isActive={activeIndex === i}
      />
    );
  });

  return (
    <div
      className={[
        "flex gap-[6px] sm:gap-2 justify-center",
        isShaking ? "animate-row-shake" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {tiles}
    </div>
  );
});

export default Row;
