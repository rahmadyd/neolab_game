"use client";

import type { FruitKey } from "@/types/neolab";

const FRUIT_NAMES: Record<FruitKey, string> = {
  apel: "Apel",
  pisang: "Pisang",
  jeruk: "Jeruk",
  anggur: "Anggur",
};

export function FruitIcon({
  fruit,
  size = 42,
}: {
  fruit: FruitKey;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={FRUIT_NAMES[fruit]}
      className="shrink-0"
    >
      {fruit === "apel" && (
        <g>
          <path d="M24 12C24 8 28 6 31 7" stroke="#2D3436" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="29" cy="10" rx="5" ry="2.8" fill="#2ED573" stroke="#2D3436" strokeWidth="1.8" />
          <path
            d="M24 15C16 12 10 19 11 28C12 37 19 41 24 39C29 41 36 37 37 28C38 19 32 12 24 15Z"
            fill="#FF6B81"
            stroke="#2D3436"
            strokeWidth="2.2"
          />
          <path d="M17 20C15.5 23 15.5 26 16.5 28" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        </g>
      )}

      {fruit === "pisang" && (
        <g>
          <path
            d="M11 32C18 39 32 37 38 22C39 18 37 13 34 11C33 17 27 29 14 29C12 29 10 30 11 32Z"
            fill="#FFD43B"
            stroke="#2D3436"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="35" cy="11" r="2" fill="#8C6D1F" />
        </g>
      )}

      {fruit === "jeruk" && (
        <g>
          <circle cx="24" cy="26" r="13" fill="#FF9F43" stroke="#2D3436" strokeWidth="2.2" />
          <ellipse cx="27" cy="11" rx="5" ry="2.8" fill="#2ED573" stroke="#2D3436" strokeWidth="1.8" />
          <circle cx="19" cy="22" r="1.5" fill="#FFFFFF" opacity="0.75" />
          <circle cx="23" cy="20" r="1.2" fill="#FFFFFF" opacity="0.75" />
        </g>
      )}

      {fruit === "anggur" && (
        <g>
          <line x1="24" y1="8" x2="24" y2="15" stroke="#2D3436" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="18" cy="20" r="5" fill="#6C5CE7" stroke="#2D3436" strokeWidth="2" />
          <circle cx="30" cy="20" r="5" fill="#6C5CE7" stroke="#2D3436" strokeWidth="2" />
          <circle cx="24" cy="24" r="5" fill="#7D6FF2" stroke="#2D3436" strokeWidth="2" />
          <circle cx="19" cy="29" r="5" fill="#6C5CE7" stroke="#2D3436" strokeWidth="2" />
          <circle cx="29" cy="29" r="5" fill="#6C5CE7" stroke="#2D3436" strokeWidth="2" />
          <circle cx="24" cy="36" r="5" fill="#7D6FF2" stroke="#2D3436" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
