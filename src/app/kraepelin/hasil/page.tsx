"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Coins,
  RotateCcw,
  Star,
  Target,
  Zap,
} from "lucide-react";
import { ConfettiBurst } from "@/components/ConfettiBurst";
import { NeoBubble } from "@/components/NeoBubble";
import { SmartphoneFrame } from "@/components/SmartphoneFrame";
import { selectActiveProfile, useNeoLabStore } from "@/lib/store";

export default function KraepelinHasilPage() {
  const hydrated = useNeoLabStore((s) => s.hydrated);
  const res = useNeoLabStore((s) => s.lastKraepelinResult);
  const profile = useNeoLabStore(selectActiveProfile);

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center p-6">
        <div className="w-full max-w-md h-64 rounded-[26px] bg-[var(--bg-surface)] animate-pulse" />
      </div>
    );
  }

  if (!res) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-6 text-center space-y-4">
          <NeoBubble
            expression="senang"
            message='Neo: "Belum ada hasil Menara Kraepelin. Ayo coba panjat satu lajur dulu!"'
          />
          <Link
            href="/dunia/kraepelin"
            className="btn-3d inline-flex items-center justify-center w-full min-h-[54px] rounded-[20px] bg-[#5F6CFF] text-white font-display font-bold"
          >
            Buka Menara Kraepelin
          </Link>
        </div>
      </div>
    );
  }

  const reducedMotion = profile?.settings.reducedMotion ?? false;
  const showConfetti = !reducedMotion && res.starsEarned === 3;

  // Build SVG line chart coordinates for Kurva Semangat Neo
  const chartW = 320;
  const chartH = 120;
  const padX = 24;
  const padY = 20;
  const maxScore = Math.max(5, ...res.laneCorrectCounts);
  const coords = res.laneCorrectCounts.map((val, idx) => {
    const x =
      res.laneCorrectCounts.length === 1
        ? chartW / 2
        : padX + (idx / (res.laneCorrectCounts.length - 1)) * (chartW - padX * 2);
    const y = padY + (chartH - padY * 2) * (1 - val / maxScore);
    return { x, y, val, laneNum: idx + 1 };
  });
  const pathD = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const neoFeedback =
    res.totalAnswered === 0
      ? 'Neo: "Belum ada jawaban di sesi ini. Ayo coba satu lajur lagi!"'
      : res.endLaneDropped
        ? `Neo: "Keren! Lajur ${res.bestLaneNumber} kamu paling cepat (${res.bestLaneCorrect} benar). Di lajur akhir agak turun, tarik napas pelan dulu sebelum lanjut ya!"`
        : `Neo: "Mantap! Lajur ${res.bestLaneNumber} paling kencang dengan ${res.bestLaneCorrect} jawaban benar dan ritmemu terjaga!"`;

  const nextLevel = Math.min(10, res.level + 1);
  const replayUrl = `/kraepelin/${res.level}?mode=${res.mode}&lajur=${res.laneCount}`;
  const nextUrl =
    res.level < 10
      ? `/kraepelin/${nextLevel}?mode=${res.mode}&lajur=${res.laneCount}`
      : "/dunia/kraepelin";

  return (
    <SmartphoneFrame>
      <div className="min-h-[100dvh] bg-[var(--bg-base)] text-[var(--text-primary)] py-8 px-4">
      <ConfettiBurst active={showConfetti} />

      <div className="max-w-lg mx-auto space-y-5">
        <header className="text-center space-y-1.5">
          <p className="text-sm font-bold text-[#5F6CFF]">
            Menara Kraepelin • Level {res.level} ({res.laneCount} Lajur)
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Menara Selesai!
          </h1>
        </header>

        {/* Stars + Coins */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-3">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                style={{ animationDelay: `${(s - 1) * 150}ms` }}
                className={`w-13 h-13 ${
                  s <= res.starsEarned
                    ? "animate-star-pop text-[var(--accent-yellow)] fill-current"
                    : "text-[var(--border)]"
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
          <span className="font-display font-bold text-lg text-[var(--accent-orange)] inline-flex items-center gap-1.5 tabular-nums">
            <Coins className="w-5 h-5" aria-hidden="true" />+{res.coinsEarned} Koin
          </span>
        </div>

        {/* Kurva Semangat Neo */}
        <section className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">
              Kurva Semangat Neo
            </h2>
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              Benar per lajur
            </span>
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full h-auto overflow-visible"
            role="img"
            aria-label="Grafik jumlah jawaban benar per lajur"
          >
            <line
              x1={padX}
              y1={chartH - padY}
              x2={chartW - padX}
              y2={chartH - padY}
              stroke="var(--border)"
              strokeWidth="2"
            />
            <path
              d={pathD}
              fill="none"
              stroke="#5F6CFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {coords.map((c) => {
              const isPeak = c.laneNum === res.bestLaneNumber;
              return (
                <g key={c.laneNum}>
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isPeak ? 6 : 4.5}
                    fill={isPeak ? "#FFD43B" : "#5F6CFF"}
                    stroke="#2D3436"
                    strokeWidth="1.5"
                  />
                  <text
                    x={c.x}
                    y={c.y - 10}
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {c.val}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="flex justify-between text-[11px] font-bold text-[var(--text-secondary)] px-3">
            {coords.map((c) => (
              <span key={c.laneNum}>L{c.laneNum}</span>
            ))}
          </div>
        </section>

        {/* Three Metric Cards */}
        <section className="grid grid-cols-3 gap-2.5">
          <div className="rounded-[20px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-3.5 text-center space-y-1">
            <Zap className="w-5 h-5 text-[#5F6CFF] mx-auto" aria-hidden="true" />
            <span className="text-xs font-bold text-[var(--text-secondary)] block">
              Kecepatan
            </span>
            <p className="font-display font-bold text-lg tabular-nums leading-tight">
              {res.avgPerLane} / ljr
            </p>
            <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {res.prevSessionDiffPerLane !== null
                ? `${res.prevSessionDiffPerLane >= 0 ? "+" : ""}${res.prevSessionDiffPerLane} dr lalu`
                : "Sesi pertama"}
            </p>
          </div>

          <div className="rounded-[20px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-3.5 text-center space-y-1">
            <Target className="w-5 h-5 text-[var(--success-text)] mx-auto" aria-hidden="true" />
            <span className="text-xs font-bold text-[var(--text-secondary)] block">
              Ketelitian
            </span>
            <p className="font-display font-bold text-lg tabular-nums leading-tight">
              {res.accuracy}%
            </p>
            <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {res.prevSessionDiffAccuracy !== null
                ? `${res.prevSessionDiffAccuracy >= 0 ? "+" : ""}${res.prevSessionDiffAccuracy}% dr lalu`
                : `${res.totalCorrect}/${res.totalAnswered}`}
            </p>
          </div>

          <div className="rounded-[20px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-3.5 text-center space-y-1">
            <Activity className="w-5 h-5 text-[var(--accent-orange)] mx-auto" aria-hidden="true" />
            <span className="text-xs font-bold text-[var(--text-secondary)] block">
              Kestabilan
            </span>
            <p className="font-display font-bold text-sm leading-tight pt-0.5">
              {res.stabilityLabel}
            </p>
            <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {res.laneCount} lajur
            </p>
          </div>
        </section>

        {/* Neo Bubble */}
        <div className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <NeoBubble
            expression={res.endLaneDropped ? "senang" : "bangga"}
            equipped={profile?.equipped}
            message={neoFeedback}
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href={replayUrl}
            className="btn-3d flex-1 min-h-[56px] rounded-[20px] border-2 border-[var(--border)] bg-[var(--bg-surface)] font-display font-bold text-base inline-flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            Main Lagi
          </Link>

          <Link
            href={nextUrl}
            className="btn-3d flex-1 min-h-[56px] rounded-[20px] bg-[#5F6CFF] border-2 border-[#3E49D6] text-white font-display font-bold text-base inline-flex items-center justify-center gap-2"
          >
            <span>Lanjut</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>

        <Link
          href="/dunia/kraepelin"
          className="block text-center text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] py-1"
        >
          Kembali ke Peta Menara Kraepelin
        </Link>
      </div>
      </div>
    </SmartphoneFrame>
  );
}
