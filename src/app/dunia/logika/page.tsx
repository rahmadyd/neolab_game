"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Box,
  CheckSquare,
  GitBranch,
  Grid,
  Hash,
  HelpCircle,
  Play,
  Scale,
  Sparkles,
  Star,
  TrendingUp,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  getLogikaGameStars,
  getWorldStars,
  selectActiveProfile,
  useNeoLabStore,
} from "@/lib/store";
import type { LogikaGameId } from "@/types/neolab";
import { getWorldById, LOGIKA_GAMES } from "@/worlds/catalog";

const GAME_ICONS: Record<LogikaGameId, React.ComponentType<{ className?: string }>> = {
  "timbangan-ajaib": Scale,
  "pola-angka": TrendingUp,
  "kotak-ajaib": Grid,
  "sudoku-mini": Hash,
  "cari-tanda": HelpCircle,
  "pohon-angka": GitBranch,
  "teka-teki-cerita": Sparkles,
  "benar-bohong": CheckSquare,
  "target-24": Star,
  "hitung-kubus": Box,
};

export default function KotaLogikaPage() {
  const router = useRouter();
  const world = getWorldById("logika")!;
  const hydrated = useNeoLabStore((s) => s.hydrated);
  const profile = useNeoLabStore(selectActiveProfile);

  const [pickingGame, setPickingGame] = useState<LogikaGameId | null>(null);

  useEffect(() => {
    if (!pickingGame) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPickingGame(null);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [pickingGame]);

  const totalLogikaStars = hydrated ? getWorldStars(profile, "logika") : 0;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] min-h-[44px]"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            Peta Dunia
          </Link>

          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-[var(--border)] bg-[var(--bg-surface)] font-display font-bold text-base tabular-nums">
            <Star
              className="w-5 h-5 text-[var(--accent-yellow)] fill-current"
              aria-hidden="true"
            />
            <span>{totalLogikaStars} / 300</span>
          </div>
        </div>

        {/* Lemon-Yellow Header */}
        <header
          className="rounded-[24px] border-2 border-[#2D3436]/20 p-5 sm:p-6"
          style={{
            backgroundColor: world.color,
            color: world.darkTextOnColor,
          }}
        >
          <p className="text-xs font-extrabold uppercase tracking-wide opacity-80">
            {world.operationLabel}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
            {world.name}
          </h1>
          <p className="text-sm font-semibold mt-1 opacity-90">
            Semua 10 mini game dan 10 levelnya terbuka! Latih nalar dengan santai tanpa timer ketat.
          </p>
        </header>

        {/* 10 Mini Game Cards Grid (All Active & Unlocked!) */}
        <section
          aria-label="Daftar mini game Kota Logika"
          className={`grid gap-4 ${
            hydrated && profile?.settings.smartphoneMode
              ? "grid-cols-1"
              : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {LOGIKA_GAMES.map((game) => {
            const Icon = GAME_ICONS[game.id] ?? Scale;
            const stars = hydrated ? getLogikaGameStars(profile, game.id) : 0;

            return (
              <article
                key={game.id}
                className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
                style={{ boxShadow: "var(--card-shadow)" }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="w-14 h-14 rounded-2xl border-2 border-[#2D2506]/20 flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: "#F9CA24",
                        color: "#2D2506",
                      }}
                    >
                      <Icon className="w-7 h-7" aria-hidden="true" />
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display font-bold text-lg">
                      {game.name}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {game.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t-2 border-[var(--border)] space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[var(--text-secondary)]">
                      10 Level Terbuka
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Star
                        className="w-4 h-4 text-[var(--accent-yellow)] fill-current"
                        aria-hidden="true"
                      />
                      {stars} / 30
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPickingGame(game.id)}
                    className="btn-3d w-full min-h-[52px] rounded-[18px] bg-[#F9CA24] border-2 border-[#C79E0C] text-[#2D2506] font-display font-bold text-base inline-flex items-center justify-center gap-2"
                  >
                    <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                    MAIN
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </div>

      {/* Level Picker Modal (All 10 Levels Unlocked!) */}
      {pickingGame && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logika-level-title"
          className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-3 sm:p-4"
        >
          <div className="w-full max-w-md rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="logika-level-title"
                className="font-display text-xl font-bold"
              >
                Pilih Level •{" "}
                {LOGIKA_GAMES.find((g) => g.id === pickingGame)?.name}
              </h2>
              <button
                type="button"
                onClick={() => setPickingGame(null)}
                aria-label="Tutup pilihan level"
                className="w-11 h-11 rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {Array.from({ length: 10 }, (_, idx) => {
                const lv = idx + 1;
                const prog =
                  hydrated && profile
                    ? profile.levelProgress[`logika:${pickingGame}:${lv}`]
                    : undefined;
                const stars = prog?.stars ?? 0;

                return (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => router.push(`/logika/${pickingGame}/${lv}`)}
                    aria-label={`Level ${lv}`}
                    className="btn-3d min-h-[60px] rounded-[16px] border-2 bg-[#F9CA24] border-[#C79E0C] text-[#2D2506] flex flex-col items-center justify-center font-display font-bold"
                  >
                    <span className="text-lg leading-none">{lv}</span>
                    <div className="flex gap-0.5 mt-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-2.5 h-2.5 ${
                            s <= stars
                              ? "text-[#2D2506] fill-current"
                              : "text-[#2D2506]/25"
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
