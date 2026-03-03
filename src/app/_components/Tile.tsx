"use client";

import { memo } from "react";
import type { LetterState } from "@/app/_lib/types";

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */
interface TileProps {
  letter: string;
  state?: LetterState;
  position: number;
  isRevealing: boolean;
  isBouncing: boolean;
  isActive: boolean;
}

/* ------------------------------------------------------------------ */
/*  State → CSS class mapping                                          */
/* ------------------------------------------------------------------ */
function getTileStateClass(letter: string, state?: LetterState): string {
  if (state === "correct") return "tile-correct";
  if (state === "present") return "tile-present";
  if (state === "absent") return "tile-absent";
  return letter ? "tile-filled" : "tile-empty";
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
const Tile = memo(function Tile({
  letter,
  state,
  position,
  isRevealing,
  isBouncing,
  isActive,
}: TileProps) {
  const stateClass = getTileStateClass(letter, state);
  const animDelay = `${position * 300}ms`;

  return (
    <div
      className={[
        // Size & layout
        "w-[56px] h-[56px] sm:w-[62px] sm:h-[62px]",
        "flex items-center justify-center",
        "rounded-xl border-2",
        // Typography
        "text-2xl sm:text-3xl font-bold uppercase text-white",
        "select-none",
        // Transitions
        "transition-all duration-300",
        // State
        stateClass,
        // Glass effect for empty/filled
        !state ? "backdrop-blur-sm" : "",
        // Animations
        isRevealing ? "animate-tile-flip" : "",
        isBouncing ? "animate-tile-bounce" : "",
        isActive && !state ? "animate-tile-pop" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        animationDelay: isRevealing || isBouncing ? animDelay : "0ms",
      }}
    >
      <span className={state ? "drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]" : ""}>
        {letter}
      </span>
    </div>
  );
});

export default Tile;
