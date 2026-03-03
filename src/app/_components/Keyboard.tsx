"use client";

import { memo, useCallback } from "react";
import type { KeyboardColorMap, LetterState } from "@/app/_lib/types";

/* ------------------------------------------------------------------ */
/*  Keyboard layout                                                    */
/* ------------------------------------------------------------------ */
const KEYBOARD_ROWS: readonly string[][] = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACK"],
];

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */
interface KeyboardProps {
  colorMap: KeyboardColorMap;
  onKey: (key: string) => void;
  disabled: boolean;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
function getKeyClass(state?: LetterState): string {
  switch (state) {
    case "correct":
      return "key-correct";
    case "present":
      return "key-present";
    case "absent":
      return "key-absent";
    default:
      return "key-default";
  }
}

/* ------------------------------------------------------------------ */
/*  Key Button                                                         */
/* ------------------------------------------------------------------ */
interface KeyButtonProps {
  keyValue: string;
  state?: LetterState;
  onKey: (key: string) => void;
  disabled: boolean;
}

const KeyButton = memo(function KeyButton({
  keyValue,
  state,
  onKey,
  disabled,
}: KeyButtonProps) {
  const handleClick = useCallback(() => {
    if (!disabled) onKey(keyValue);
  }, [disabled, keyValue, onKey]);

  const isWide = keyValue === "ENTER" || keyValue === "BACK";
  const displayText = keyValue === "BACK" ? "⌫" : keyValue;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={keyValue}
      className={[
        "flex items-center justify-center",
        "rounded-xl border",
        "text-white/90 text-xs sm:text-sm font-semibold uppercase",
        "h-[48px] sm:h-[56px]",
        isWide ? "min-w-[54px] sm:min-w-[68px] px-2 text-[10px] sm:text-xs" : "min-w-[30px] sm:min-w-[40px]",
        "transition-all duration-150",
        "select-none cursor-pointer",
        "active:scale-95",
        "disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100",
        "backdrop-blur-sm",
        getKeyClass(state),
      ].join(" ")}
    >
      {displayText}
    </button>
  );
});

/* ------------------------------------------------------------------ */
/*  Keyboard Component                                                 */
/* ------------------------------------------------------------------ */
const Keyboard = memo(function Keyboard({
  colorMap,
  onKey,
  disabled,
}: KeyboardProps) {
  return (
    <div className="glass rounded-2xl p-3 sm:p-4 w-full max-w-[540px]">
      <div className="flex flex-col gap-[5px] sm:gap-[6px] items-center">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-[4px] sm:gap-[5px] justify-center">
            {row.map((key) => (
              <KeyButton
                key={key}
                keyValue={key}
                state={
                  key !== "ENTER" && key !== "BACK"
                    ? colorMap[key]
                    : undefined
                }
                onKey={onKey}
                disabled={disabled}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
});

export default Keyboard;
