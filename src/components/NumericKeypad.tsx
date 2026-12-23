"use client";

import { Check, Delete } from "lucide-react";

interface NumericKeypadProps {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  disabled?: boolean;
  canSubmit: boolean;
  instant?: boolean;
}

const KEY_STYLES = [
  { d: "1", bg: "bg-[#E8F4FF] text-[#14304A] border-[#B6DBFA]" },
  { d: "2", bg: "bg-[#E9FBF0] text-[#103821] border-[#ADECC6]" },
  { d: "3", bg: "bg-[#FFF5E5] text-[#452704] border-[#FFD79E]" },
  { d: "4", bg: "bg-[#F1EDFF] text-[#281E66] border-[#CEC3FC]" },
  { d: "5", bg: "bg-[#E6FAFA] text-[#093635] border-[#9CEBE9]" },
  { d: "6", bg: "bg-[#FFF9DB] text-[#3D3102] border-[#FCE588]" },
  { d: "7", bg: "bg-[#FFEBF0] text-[#4B101B] border-[#FFC2CF]" },
  { d: "8", bg: "bg-[#E8F4FF] text-[#14304A] border-[#B6DBFA]" },
  { d: "9", bg: "bg-[#E9FBF0] text-[#103821] border-[#ADECC6]" },
];

export function NumericKeypad({
  onDigit,
  onBackspace,
  onSubmit,
  disabled = false,
  canSubmit,
  instant = false,
}: NumericKeypadProps) {
  return (
    <div
      className="grid grid-cols-3 gap-2.5 w-full max-w-xs mx-auto select-none touch-manipulation"
      role="group"
      aria-label="Keypad angka"
    >
      {KEY_STYLES.map(({ d, bg }) => (
        <button
          key={d}
          type="button"
          disabled={disabled}
          onClick={() => onDigit(d)}
          className={`btn-3d min-h-[58px] rounded-[20px] border-2 font-display text-2xl font-bold tabular-nums disabled:opacity-50 ${bg}`}
        >
          {d}
        </button>
      ))}

      {!instant && (
        <button
          type="button"
          disabled={disabled}
          onClick={onBackspace}
          aria-label="Hapus angka"
          className="btn-3d min-h-[58px] rounded-[20px] border-2 border-[#FFC2CF] bg-[#FFEBF0] text-[#4B101B] flex items-center justify-center disabled:opacity-50"
        >
          <Delete className="w-6 h-6" aria-hidden="true" />
        </button>
      )}

      <button
        style={instant ? { gridColumn: 2 } : undefined}
        type="button"
        disabled={disabled}
        onClick={() => onDigit("0")}
        className="btn-3d min-h-[58px] rounded-[20px] border-2 border-[#CEC3FC] bg-[#F1EDFF] text-[#281E66] font-display text-2xl font-bold tabular-nums disabled:opacity-50"
      >
        0
      </button>

      {!instant && (
        <button
          type="button"
          disabled={disabled || !canSubmit}
          onClick={onSubmit}
          aria-label="Kirim jawaban"
          className="btn-3d min-h-[58px] rounded-[20px] border-2 border-[#189E50] bg-[#2ED573] text-[#0D2B19] flex items-center justify-center font-bold disabled:opacity-45"
        >
          <Check className="w-7 h-7 stroke-[2.75]" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
