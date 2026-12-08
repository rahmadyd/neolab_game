"use client";

import type { AccessorySlot, NeoExpression } from "@/types/neolab";

interface NeoMascotProps {
  expression?: NeoExpression;
  size?: number;
  equipped?: Partial<Record<AccessorySlot, string>>;
  className?: string;
}

export function NeoMascot({
  expression = "senang",
  size = 84,
  equipped,
  className = "",
}: NeoMascotProps) {
  const bodyColor =
    equipped?.color === "color_tosca"
      ? "#00CEC9"
      : equipped?.color === "color_oranye"
        ? "#FF9F43"
        : "#6C5CE7";
  const accentColor =
    equipped?.color === "color_tosca" ? "#6C5CE7" : "#00CEC9";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Space background badge if equipped */}
      {equipped?.bg === "bg_luar_angkasa" && (
        <g>
          <circle cx="50" cy="54" r="44" fill="#1E1B3A" />
          <circle cx="20" cy="30" r="2" fill="#FFD43B" />
          <circle cx="80" cy="28" r="2.2" fill="#00CEC9" />
          <circle cx="78" cy="76" r="1.8" fill="#FFD43B" />
        </g>
      )}

      {/* Antenna */}
      <line
        x1="50"
        y1="22"
        x2="50"
        y2="12"
        stroke="#2D3436"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle
        cx="50"
        cy="10"
        r="4.5"
        fill="#FFD43B"
        stroke="#2D3436"
        strokeWidth="2"
      />

      {/* Short rounded arms */}
      <rect
        x="11"
        y="50"
        width="12"
        height="22"
        rx="6"
        fill={accentColor}
        stroke="#2D3436"
        strokeWidth="2.5"
      />
      <rect
        x="77"
        y="50"
        width="12"
        height="22"
        rx="6"
        fill={accentColor}
        stroke="#2D3436"
        strokeWidth="2.5"
      />

      {/* Round robot body */}
      <rect
        x="20"
        y="24"
        width="60"
        height="62"
        rx="24"
        fill={bodyColor}
        stroke="#2D3436"
        strokeWidth="3"
      />

      {/* Belly plate */}
      <rect
        x="34"
        y="71"
        width="32"
        height="10"
        rx="5"
        fill={accentColor}
        stroke="#2D3436"
        strokeWidth="2"
      />

      {/* Face Screen */}
      <rect
        x="28"
        y="34"
        width="44"
        height="31"
        rx="12"
        fill="#1E1B3A"
        stroke="#2D3436"
        strokeWidth="2.5"
      />

      {/* Expressions */}
      {expression === "senang" && (
        <g>
          <path
            d="M36 47C38 43 42 43 44 47"
            stroke="#00CEC9"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M56 47C58 43 62 43 64 47"
            stroke="#00CEC9"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M42 54C45 58 55 58 58 54"
            stroke="#FFD43B"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}

      {expression === "semangat" && (
        <g>
          <circle cx="40" cy="46" r="4" fill="#00CEC9" />
          <circle cx="60" cy="46" r="4" fill="#00CEC9" />
          <circle cx="41.5" cy="44.5" r="1.4" fill="#FFFFFF" />
          <circle cx="61.5" cy="44.5" r="1.4" fill="#FFFFFF" />
          <path
            d="M41 53C43 59 57 59 59 53Z"
            fill="#FFD43B"
          />
        </g>
      )}

      {expression === "berpikir" && (
        <g>
          <circle cx="40" cy="46" r="3.5" fill="#00CEC9" />
          <line
            x1="55"
            y1="46"
            x2="64"
            y2="45"
            stroke="#00CEC9"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M44 55H55"
            stroke="#FFD43B"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {expression === "bangga" && (
        <g>
          <polygon
            points="40,41 41.5,45 45.5,45 42.3,47.5 43.5,51.5 40,49 36.5,51.5 37.7,47.5 34.5,45 38.5,45"
            fill="#FFD43B"
          />
          <polygon
            points="60,41 61.5,45 65.5,45 62.3,47.5 63.5,51.5 60,49 56.5,51.5 57.7,47.5 54.5,45 58.5,45"
            fill="#FFD43B"
          />
          <path
            d="M42 56C46 60 54 60 58 56"
            stroke="#2ED573"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}

      {expression === "sedih" && (
        <g>
          <path
            d="M36 47C38 49 42 49 44 47"
            stroke="#00CEC9"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M56 47C58 49 62 49 64 47"
            stroke="#00CEC9"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M44 57C47 54 53 54 56 57"
            stroke="#FF9F43"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Equipped Glasses */}
      {equipped?.glasses === "glasses_bintang" && (
        <g>
          <circle
            cx="40"
            cy="46"
            r="7.5"
            stroke="#FFD43B"
            strokeWidth="2.4"
            fill="rgba(255,212,59,0.12)"
          />
          <circle
            cx="60"
            cy="46"
            r="7.5"
            stroke="#FFD43B"
            strokeWidth="2.4"
            fill="rgba(255,212,59,0.12)"
          />
          <line x1="47.5" y1="46" x2="52.5" y2="46" stroke="#FFD43B" strokeWidth="2.4" />
        </g>
      )}

      {equipped?.glasses === "glasses_visor" && (
        <rect
          x="31"
          y="40"
          width="38"
          height="12"
          rx="6"
          fill="rgba(0, 206, 201, 0.28)"
          stroke="#00CEC9"
          strokeWidth="2.2"
        />
      )}

      {/* Equipped Hats */}
      {equipped?.hat === "hat_topi_ilmuwan" && (
        <g>
          <path
            d="M28 24C30 14 70 14 72 24Z"
            fill="#54A0FF"
            stroke="#2D3436"
            strokeWidth="2.4"
          />
          <rect
            x="24"
            y="22"
            width="52"
            height="5"
            rx="2.5"
            fill="#00CEC9"
            stroke="#2D3436"
            strokeWidth="2"
          />
        </g>
      )}

      {equipped?.hat === "hat_mahkota" && (
        <path
          d="M32 24L36 11L44 19L50 9L56 19L64 11L68 24Z"
          fill="#FFD43B"
          stroke="#2D3436"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
