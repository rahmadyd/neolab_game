"use client";

import Link from "next/link";
import { ArrowRight, Coins, RotateCcw, Sparkles, Star } from "lucide-react";
import { ConfettiBurst } from "@/components/ConfettiBurst";
import { NeoBubble } from "@/components/NeoBubble";
import { SmartphoneFrame } from "@/components/SmartphoneFrame";
import { selectActiveProfile, useNeoLabStore } from "@/lib/store";
import { getWorldById, STICKERS } from "@/worlds/catalog";

export default function HasilPage() {
  const hydrated = useNeoLabStore((s) => s.hydrated);
  const lastResult = useNeoLabStore((s) => s.lastResult);
  const profile = useNeoLabStore(selectActiveProfile);

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center p-6">
        <div className="w-full max-w-md h-64 rounded-[26px] bg-[var(--bg-surface)] animate-pulse" />
      </div>
    );
  }

  if (!lastResult) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-6 text-center space-y-4">
          <NeoBubble
            expression="senang"
            message='Neo: "Belum ada hasil main. Ayo coba satu level dulu!"'
          />
          <Link
            href="/"
            className="btn-3d btn-3d-primary inline-flex items-center justify-center w-full min-h-[56px] rounded-[20px] font-display font-bold"
          >
            Pilih Dunia Hitung
          </Link>
        </div>
      </div>
    );
  }

  const world = getWorldById(lastResult.worldId);
  const avgSec = (lastResult.avgTimeMs / 1000).toFixed(1).replace(".", ",");
  const hasNextLevel = !lastResult.isFreePractice && lastResult.level < 10;
  const nextLevelUrl = `/main/${lastResult.worldId}/${lastResult.level + 1}?mode=${lastResult.mode}`;
  const replayUrl =
    lastResult.isFreePractice && lastResult.selectedTables?.length
      ? `/main/${lastResult.worldId}/1?mode=${lastResult.mode}&tabel=${lastResult.selectedTables.join(",")}`
      : `/main/${lastResult.worldId}/${lastResult.level}?mode=${lastResult.mode}`;

  const reducedMotion = profile?.settings.reducedMotion ?? false;
  const showConfetti = !reducedMotion && lastResult.starsEarned === 3;

  const neoPraise =
    lastResult.totalQuestions === 0
      ? 'Neo: "Belum ada jawaban di sesi ini. Ayo coba lagi, Neo temani!"'
      : lastResult.starsEarned === 3
      ? `Neo: "Luar biasa! Kamu dapat 3 bintang di ${world?.name ?? "dunia ini"}!"`
      : lastResult.starsEarned === 2
        ? `Neo: "Hebat! Sedikit lagi dapat 3 bintang!"`
        : `Neo: "Bagus! Kamu berhasil menyelesaikan level ini!"`;

  return (
    <SmartphoneFrame>
      <div className="min-h-[100dvh] bg-[var(--bg-base)] text-[var(--text-primary)] py-8 px-4">
      <ConfettiBurst active={showConfetti} />

      <div className="max-w-lg mx-auto space-y-5">
        <header className="text-center space-y-2">
          <p className="text-sm font-bold text-[var(--primary)]">
            {world?.name} •{" "}
            {lastResult.isFreePractice
              ? "Latihan Bebas"
              : `Level ${lastResult.level}`}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Level Selesai!
          </h1>
        </header>

        {/* Stars Display */}
        <div
          className="flex items-center justify-center gap-4 py-2"
          aria-label={`Mendapat ${lastResult.starsEarned} dari 3 bintang`}
        >
          {[1, 2, 3].map((s) => {
            const earned = s <= lastResult.starsEarned;
            return (
              <Star
                key={s}
                style={{ animationDelay: `${(s - 1) * 160}ms` }}
                className={`w-14 h-14 sm:w-16 sm:h-16 ${
                  earned
                    ? "animate-star-pop text-[var(--accent-yellow)] fill-current drop-shadow"
                    : "text-[var(--border)]"
                }`}
                aria-hidden="true"
              />
            );
          })}
        </div>

        {/* Stats & Coins */}
        <section className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-5 grid grid-cols-3 gap-3 text-center">
          <div>
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              Benar
            </span>
            <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
              {lastResult.correctCount}/{lastResult.totalQuestions}
            </p>
          </div>
          <div>
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              Rata-rata
            </span>
            <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
              {avgSec} dtk
            </p>
          </div>
          <div>
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              Koin
            </span>
            <p className="font-display text-2xl font-bold tabular-nums mt-0.5 text-[var(--accent-orange)] inline-flex items-center justify-center gap-1">
              <Coins className="w-5 h-5" aria-hidden="true" />+
              {lastResult.coinsEarned}
            </p>
          </div>
        </section>

        {/* Neo Bubble */}
        <div className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <NeoBubble
            expression={lastResult.starsEarned >= 2 ? "bangga" : "senang"}
            equipped={profile?.equipped}
            message={neoPraise}
          />
        </div>

        {/* Newly Unlocked Stickers */}
        {lastResult.unlockedStickers.length > 0 && (
          <div className="rounded-[22px] border-2 border-[var(--accent-yellow)] bg-[var(--bg-surface)] p-4 flex items-center gap-3">
            <Sparkles
              className="w-6 h-6 text-[var(--accent-orange)] shrink-0"
              aria-hidden="true"
            />
            <div className="text-sm font-bold">
              Stiker baru terbuka:{" "}
              {lastResult.unlockedStickers
                .map((id) => STICKERS.find((s) => s.id === id)?.name ?? id)
                .join(", ")}
              !
            </div>
          </div>
        )}

        {/* Struggled Facts */}
        {lastResult.struggledFacts.length > 0 && (
          <section className="rounded-[22px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-2">
            <h2 className="font-display font-bold text-base">
              Yang masih perlu dilatih:
            </h2>
            <div className="flex flex-wrap gap-2">
              {lastResult.struggledFacts.map((fact) => (
                <span
                  key={fact}
                  className="px-3.5 py-1.5 rounded-full bg-[var(--try-again-soft)] text-[var(--try-again-text)] font-display font-bold text-base"
                >
                  {fact}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <Link
            href={replayUrl}
            className="btn-3d flex-1 min-h-[58px] rounded-[20px] border-2 border-[var(--border)] bg-[var(--bg-surface)] font-display font-bold text-base flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            Main Lagi
          </Link>

          {hasNextLevel && (
            <Link
              href={nextLevelUrl}
              className="btn-3d btn-3d-primary flex-1 min-h-[58px] rounded-[20px] font-display font-bold text-base flex items-center justify-center gap-2"
            >
              Level Berikutnya
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          )}
        </div>

        <Link
          href={`/dunia/${lastResult.worldId}`}
          className="block text-center text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] py-2"
        >
          Kembali ke Peta {world?.name}
        </Link>
      </div>
      </div>
    </SmartphoneFrame>
  );
}
