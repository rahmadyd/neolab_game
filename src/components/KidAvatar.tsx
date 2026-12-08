"use client";

import type { AvatarId } from "@/types/neolab";

interface KidAvatarProps {
  avatar: AvatarId;
  size?: number;
}

export function KidAvatar({ avatar, size = 48 }: KidAvatarProps) {
  const palette: Record<AvatarId, { bg: string; accent: string }> = {
    robot_ungu: { bg: "#6C5CE7", accent: "#00CEC9" },
    kucing_tosca: { bg: "#00CEC9", accent: "#FFD43B" },
    dino_hijau: { bg: "#2ED573", accent: "#FFD43B" },
    roket_oranye: { bg: "#FF9F43", accent: "#6C5CE7" },
    bintang_kuning: { bg: "#FFD43B", accent: "#FF9F43" },
    panda_biru: { bg: "#54A0FF", accent: "#FFFFFF" },
  };
  const { bg, accent } = palette[avatar];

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
      <circle cx="32" cy="32" r="30" fill={bg} stroke="#2D3436" strokeWidth="2.5" />

      {avatar === "robot_ungu" && (
        <g>
          <rect x="16" y="21" width="32" height="22" rx="9" fill="#1E1B3A" />
          <circle cx="25" cy="31" r="3" fill={accent} />
          <circle cx="39" cy="31" r="3" fill={accent} />
          <path d="M26 37C29 40 35 40 38 37" stroke="#FFD43B" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {avatar === "kucing_tosca" && (
        <g>
          <polygon points="16,24 21,12 28,21" fill="#FFFFFF" stroke="#2D3436" strokeWidth="2" />
          <polygon points="48,24 43,12 36,21" fill="#FFFFFF" stroke="#2D3436" strokeWidth="2" />
          <circle cx="32" cy="35" r="15" fill="#FFFFFF" stroke="#2D3436" strokeWidth="2" />
          <circle cx="26" cy="33" r="2.5" fill="#2D3436" />
          <circle cx="38" cy="33" r="2.5" fill="#2D3436" />
          <polygon points="30,37 34,37 32,40" fill="#FF6B81" />
        </g>
      )}

      {avatar === "dino_hijau" && (
        <g>
          <circle cx="32" cy="35" r="15" fill="#FFFFFF" stroke="#2D3436" strokeWidth="2" />
          <circle cx="26" cy="32" r="2.5" fill="#2D3436" />
          <circle cx="38" cy="32" r="2.5" fill="#2D3436" />
          <path d="M26 39C29 43 35 43 38 39" stroke="#2D3436" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="17" r="4" fill={accent} stroke="#2D3436" strokeWidth="2" />
        </g>
      )}

      {avatar === "roket_oranye" && (
        <g>
          <path d="M32 13C38 22 40 32 40 43H24C24 32 26 22 32 13Z" fill="#FFFFFF" stroke="#2D3436" strokeWidth="2.2" />
          <circle cx="32" cy="29" r="4.5" fill={accent} stroke="#2D3436" strokeWidth="2" />
          <path d="M27 45L32 52L37 45" fill="#FFD43B" stroke="#2D3436" strokeWidth="1.8" />
        </g>
      )}

      {avatar === "bintang_kuning" && (
        <g>
          <polygon
            points="32,14 37,25 49,26 40,34 43,46 32,40 21,46 24,34 15,26 27,25"
            fill="#FFFFFF"
            stroke="#2D3436"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="28" cy="31" r="2" fill="#2D3436" />
          <circle cx="36" cy="31" r="2" fill="#2D3436" />
        </g>
      )}

      {avatar === "panda_biru" && (
        <g>
          <circle cx="20" cy="21" r="5" fill="#2D3436" />
          <circle cx="44" cy="21" r="5" fill="#2D3436" />
          <circle cx="32" cy="35" r="14" fill="#FFFFFF" stroke="#2D3436" strokeWidth="2" />
          <ellipse cx="26" cy="33" rx="3.5" ry="4.5" fill="#2D3436" />
          <ellipse cx="38" cy="33" rx="3.5" ry="4.5" fill="#2D3436" />
          <circle cx="26" cy="32.5" r="1.2" fill="#FFFFFF" />
          <circle cx="38" cy="32.5" r="1.2" fill="#FFFFFF" />
          <circle cx="32" cy="39" r="2" fill="#2D3436" />
        </g>
      )}
    </svg>
  );
}
