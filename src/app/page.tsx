"use client";

import Link from "next/link";
import { Play, Star } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { NeoBubble } from "@/components/NeoBubble";
import { WorldIllustration } from "@/components/WorldIllustration";
import {
  getWorldStars,
  selectActiveProfile,
  useNeoLabStore,
} from "@/lib/store";
import { WORLDS } from "@/worlds/catalog";

export default function HomePage() {
  const hydrated = useNeoLabStore((s) => s.hydrated);
  const profile = useNeoLabStore(selectActiveProfile);

  return (
    <AppShell>
      <BackgroundMusic track="landing" />
      <div className="space-y-6">
        {/* Neo Greeting Bubble */}
        <section aria-label="Sapaan Neo">
          <div className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <NeoBubble
              expression="semangat"
              equipped={profile?.equipped}
              message={
                hydrated && profile
                  ? `Neo: "Halo ${profile.nickname}! Semua dunia terbuka, bebas pilih mana saja!"`
                  : 'Neo: "Halo! Semua dunia terbuka, ayo eksplorasi bareng Neo!"'
              }
            />
          </div>
        </section>

        {/* All Worlds Grid (All Unlocked!) */}
        <section className="space-y-3" aria-label="Semua dunia hitung">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Peta Dunia Hitung
          </h1>

          <div
            className={`grid gap-4 ${
              hydrated && profile?.settings.smartphoneMode
                ? "grid-cols-1"
                : "grid-cols-1 sm:grid-cols-2"
            }`}
          >
            {WORLDS.map((world) => {
              const stars = hydrated ? getWorldStars(profile, world.id) : 0;
              const maxStars = world.id === "logika" ? 300 : 30;
              const subtitleText =
                world.id === "logika"
                  ? `${world.operationLabel} • 10 Mini Game Terbuka`
                  : `${world.operationLabel} • 10 Level Terbuka`;

              return (
                <article
                  key={world.id}
                  className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
                  style={{ boxShadow: "var(--card-shadow)" }}
                >
                  <div className="flex items-start gap-4">
                    <WorldIllustration
                      color={world.color}
                      symbol={world.symbol}
                      textColor={world.darkTextOnColor}
                      size={64}
                    />
                    <div className="min-w-0 space-y-1">
                      <h2 className="font-display text-xl font-bold leading-tight">
                        {world.name}
                      </h2>
                      <p className="text-sm text-[var(--text-secondary)]">
                        {subtitleText}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t-2 border-[var(--border)]">
                    <div className="flex items-center gap-1.5 font-display font-bold text-base tabular-nums">
                      <Star
                        className="w-5 h-5 text-[var(--accent-yellow)] fill-current"
                        aria-hidden="true"
                      />
                      <span>
                        {stars} / {maxStars}
                      </span>
                    </div>

                    <Link
                      href={`/dunia/${world.id}`}
                      className="btn-3d btn-3d-primary inline-flex items-center justify-center gap-2 px-6 min-h-[56px] rounded-[20px] font-display font-bold text-lg"
                    >
                      <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                      MAIN
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
