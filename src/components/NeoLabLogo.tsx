export function NeoLabLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="8"
        fill="var(--bg-elevated)"
        stroke="var(--accent-cyan)"
        strokeWidth="1.75"
      />
      {/* Erlenmeyer beaker silhouette + calibrated liquid line */}
      <path
        d="M13 8H19M14.5 8V12.2L10.4 19.6C9.85 20.6 10.58 21.8 11.72 21.8H20.28C21.42 21.8 22.15 20.6 21.6 19.6L17.5 12.2V8"
        stroke="var(--text-primary)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.8 17.5H20.2"
        stroke="var(--accent-cyan)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="15" cy="19.7" r="1" fill="var(--accent-amber)" />
      <circle cx="17.8" cy="19.3" r="0.85" fill="var(--accent-cyan)" />
    </svg>
  );
}
