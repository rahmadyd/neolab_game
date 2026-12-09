"use client";

interface WorldIllustrationProps {
  color: string;
  symbol: string;
  textColor?: string;
  size?: number;
}

export function WorldIllustration({
  color,
  symbol,
  textColor = "#FFFFFF",
  size = 56,
}: WorldIllustrationProps) {
  const fontSize = symbol.length <= 1 ? 32 : symbol.length === 2 ? 26 : 21;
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
      <text
        x="32"
        y="34"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={textColor}
        fontSize={fontSize}
        fontWeight="700"
        fontFamily="var(--font-fredoka), sans-serif"
      >
        {symbol}
      </text>
    </svg>
  );
}
