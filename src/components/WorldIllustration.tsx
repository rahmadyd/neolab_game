"use client";

import type { WorldId } from "@/types/neolab";

interface WorldIllustrationProps {
  worldId: WorldId;
  color: string;
  symbol: string;
  size?: number;
}

export function WorldIllustration({
  worldId,
  color,
  symbol,
  size = 56,
}: WorldIllustrationProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="18"
        fill={color}
        stroke="#2D3436"
        strokeWidth="2.5"
      />
      {worldId === "penjumlahan" && (
        <g>
          <path d="M12 46C18 36 46 36 52 46Z" fill="#FFD43B" stroke="#2D3436" strokeWidth="2" />
          <circle cx="48" cy="17" r="6" fill="#FFD43B" stroke="#2D3436" strokeWidth="2" />
        </g>
      )}
      {worldId === "perkalian" && (
        <g>
          <polygon points="10,48 27,20 42,48" fill="#FFFFFF" opacity="0.55" />
          <polygon points="24,48 39,23 54,48" fill="#FFFFFF" opacity="0.35" />
        </g>
      )}
      {worldId === "kraepelin" && (
        <g>
          <rect x="20" y="14" width="24" height="38" rx="6" fill="#FFFFFF" opacity="0.22" />
          <line x1="22" y1="26" x2="42" y2="26" stroke="#FFFFFF" strokeWidth="2" opacity="0.55" />
          <line x1="22" y1="38" x2="42" y2="38" stroke="#FFFFFF" strokeWidth="2" opacity="0.55" />
        </g>
      )}
      {worldId === "logika" && (
        <g>
          <line x1="16" y1="25" x2="48" y2="25" stroke="#2D2506" strokeWidth="2.4" strokeLinecap="round" opacity="0.35" />
          <circle cx="20" cy="36" r="6" fill="#FFFFFF" opacity="0.5" />
          <circle cx="44" cy="36" r="6" fill="#FFFFFF" opacity="0.5" />
        </g>
      )}
      <text
        x="32"
        y="36"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={worldId === "logika" ? "#2D2506" : "#FFFFFF"}
        stroke="#2D3436"
        strokeWidth={worldId === "logika" ? "0.4" : "1.1"}
        fontSize="25"
        fontWeight="700"
        fontFamily="var(--font-fredoka), sans-serif"
      >
        {symbol}
      </text>
    </svg>
  );
}
