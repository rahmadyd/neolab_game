"use client";

interface TimerBarProps {
  remainingSec: number;
  totalSec: number;
}

export function TimerBar({ remainingSec, totalSec }: TimerBarProps) {
  const ratio = totalSec > 0 ? Math.max(0, Math.min(1, remainingSec / totalSec)) : 0;
  const pct = Math.round(ratio * 100);
  const isOrange = remainingSec <= 10;
  const isYellow = remainingSec <= 20 && remainingSec > 10;

  // Kid-friendly colors: tosca -> yellow -> warm orange (never scary red)
  const barColor = isOrange
    ? "bg-[var(--accent-orange)]"
    : isYellow
      ? "bg-[var(--accent-yellow)]"
      : "bg-[var(--secondary)]";

  return (
    <div
      className="w-full"
      aria-label={`Sisa waktu ${Math.ceil(remainingSec)} detik`}
    >
      <div className="h-3.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden border-2 border-[var(--border)]">
        <div
          className={`h-full rounded-full transition-[width,background-color] duration-200 ${barColor} ${
            isOrange ? "animate-pulse" : ""
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
