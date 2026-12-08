"use client";

const CONFETTI_PIECES = [
  { left: "8%", delay: "0ms", color: "#FFD43B" },
  { left: "16%", delay: "120ms", color: "#2ED573" },
  { left: "24%", delay: "60ms", color: "#6C5CE7" },
  { left: "34%", delay: "180ms", color: "#00CEC9" },
  { left: "44%", delay: "40ms", color: "#FF9F43" },
  { left: "54%", delay: "150ms", color: "#FF6B81" },
  { left: "64%", delay: "90ms", color: "#FFD43B" },
  { left: "74%", delay: "210ms", color: "#2ED573" },
  { left: "84%", delay: "70ms", color: "#6C5CE7" },
  { left: "92%", delay: "140ms", color: "#00CEC9" },
];

export function ConfettiBurst({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 h-48 overflow-hidden z-40"
    >
      {CONFETTI_PIECES.map((p, idx) => (
        <span
          key={idx}
          className="animate-confetti absolute top-2 w-3.5 h-3.5 rounded-sm"
          style={{
            left: p.left,
            backgroundColor: p.color,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
