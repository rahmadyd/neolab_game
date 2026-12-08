"use client";

import Link from "next/link";
import { ArrowRight, Coins, Lightbulb, RotateCcw, Star } from "lucide-react";
import { ConfettiBurst } from "@/components/ConfettiBurst";
import { FruitIcon } from "@/components/FruitIcon";
import { NeoBubble } from "@/components/NeoBubble";
import { SmartphoneFrame } from "@/components/SmartphoneFrame";
import { selectActiveProfile, useNeoLabStore } from "@/lib/store";
import { LOGIKA_GAMES } from "@/worlds/catalog";

export default function LogikaHasilPage() {
  const hydrated = useNeoLabStore((s) => s.hydrated);
  const res = useNeoLabStore((s) => s.lastLogikaResult);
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
            message='Neo: "Belum ada teka-teki yang diselesaikan. Ayo main di Kota Logika!"'
          />
          <Link
            href="/dunia/logika"
            className="btn-3d inline-flex items-center justify-center w-full min-h-[54px] rounded-[20px] bg-[#F9CA24] text-[#2D2506] font-display font-bold"
          >
            Buka Kota Logika
          </Link>
        </div>
      </div>
    );
  }

  const gameDef = LOGIKA_GAMES.find((g) => g.id === res.gameId);
  const reducedMotion = profile?.settings.reducedMotion ?? false;
  const showConfetti = !reducedMotion && res.starsEarned === 3;

  const neoPraise =
    res.starsEarned === 3
      ? 'Neo: "Hebat! Kamu menyelesaikan level ini tanpa melihat petunjuk!"'
      : res.starsEarned === 2
        ? 'Neo: "Keren! Dengan sedikit petunjuk, kamu berhasil memecahkan semuanya!"'
        : 'Neo: "Bagus sekali sudah belajar langkahnya! Yuk coba lagi nanti biar makin lancar!"';

  const replayUrl = `/logika/${res.gameId}/${res.level}`;
  const hasNext = res.level < 10;
  const nextUrl = `/logika/${res.gameId}/${res.level + 1}`;

  return (
    <SmartphoneFrame>
      <div className="min-h-[100dvh] bg-[var(--bg-base)] text-[var(--text-primary)] py-8 px-4">
      <ConfettiBurst active={showConfetti} />

      <div className="max-w-lg mx-auto space-y-5">
        <header className="text-center space-y-1.5">
          <p className="text-sm font-bold text-[#9A7A00]">
            Kota Logika • {gameDef?.name} • Level {res.level}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Teka-teki Terpecahkan!
          </h1>
        </header>

        {/* Stars + Coins */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-3">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                style={{ animationDelay: `${(s - 1) * 150}ms` }}
                className={`w-14 h-14 ${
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

        {/* Illustrated Solution Card */}
        <section className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[#D98200]" aria-hidden="true" />
            <h2 className="font-display font-bold text-lg">
              Cara Menyelesaikannya
            </h2>
          </div>

          {res.featuredRows && res.featuredRows.length > 0 && (
            <div className="rounded-2xl bg-[var(--bg-elevated)] p-3 space-y-2">
              {res.featuredRows.map((row, rIdx) => (
                <div
                  key={rIdx}
                  className="flex items-center justify-between text-sm font-bold"
                >
                  <div className="flex items-center gap-1">
                    {row.leftFruits.map((fr, fIdx) => (
                      <span key={fIdx} className="inline-flex items-center gap-1">
                        {fIdx > 0 && <span>+</span>}
                        <FruitIcon fruit={fr} size={26} />
                      </span>
                    ))}
                  </div>
                  <span className="font-display text-base">
                    = {row.rightValue}
                  </span>
                </div>
              ))}
              {res.featuredTargetFruit && res.featuredCorrectAnswer && (
                <div className="pt-1 border-t border-[var(--border)] flex items-center gap-2 font-display font-bold text-base">
                  <FruitIcon fruit={res.featuredTargetFruit} size={28} />
                  <span>= {res.featuredCorrectAnswer}</span>
                </div>
              )}
            </div>
          )}

          <ol className="space-y-1.5 text-sm font-semibold list-decimal list-inside">
            {res.featuredSolutionSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>

        {/* Neo Praise Bubble */}
        <div className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <NeoBubble
            expression={res.starsEarned >= 2 ? "bangga" : "senang"}
            equipped={profile?.equipped}
            message={neoPraise}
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

          {hasNext && (
            <Link
              href={nextUrl}
              className="btn-3d flex-1 min-h-[56px] rounded-[20px] bg-[#F9CA24] border-2 border-[#C79E0C] text-[#2D2506] font-display font-bold text-base inline-flex items-center justify-center gap-2"
            >
              <span>Level Berikutnya</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          )}
        </div>

        <Link
          href="/dunia/logika"
          className="block text-center text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] py-1"
        >
          Kembali ke Kota Logika
        </Link>
      </div>
      </div>
    </SmartphoneFrame>
  );
}
