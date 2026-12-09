"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Play, Skull, Sparkles, Star, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  getWorldStars,
  selectActiveProfile,
  useNeoLabStore,
} from "@/lib/store";
import type { ClassicWorldId, ModeId } from "@/types/neolab";
import { getWorldById, isClassicWorldId, MODES } from "@/worlds/catalog";

function WorldMapContent({
  params,
}: {
  params: Promise<{ nama: string }>;
}) {
  const { nama } = use(params);
  const router = useRouter();
  const world = getWorldById(nama);

  const hydrated = useNeoLabStore((s) => s.hydrated);
  const profile = useNeoLabStore(selectActiveProfile);

  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [freePracticeOpen, setFreePracticeOpen] = useState(false);
  const [chosenTables, setChosenTables] = useState<number[]>([6, 7]);
  const [chosenFreeMode, setChosenFreeMode] = useState<ModeId>("pilih");

  useEffect(() => {
    if (selectedLevel === null && !freePracticeOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedLevel(null);
        setFreePracticeOpen(false);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [selectedLevel, freePracticeOpen]);

  if (!world || !isClassicWorldId(world.id)) {
    return (
      <AppShell>
        <div className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-6 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold">
            Dunia tidak ditemukan
          </h1>
          <Link
            href="/"
            className="btn-3d btn-3d-primary inline-flex items-center justify-center px-6 min-h-[56px] rounded-[20px] font-display font-bold"
          >
            Kembali ke Peta Dunia
          </Link>
        </div>
      </AppShell>
    );
  }

  const worldId: ClassicWorldId = world.id;
  const totalStars = hydrated ? getWorldStars(profile, worldId) : 0;
  const modes =
    worldId === "pemrograman"
      ? MODES.filter((m) => m.id !== "hilang")
      : MODES;

  const toggleTable = (t: number) => {
    setChosenTables((prev) =>
      prev.includes(t)
        ? prev.length > 1
          ? prev.filter((x) => x !== t)
          : prev
        : [...prev, t].sort((a, b) => a - b)
    );
  };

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
            <span>{totalStars} / 30</span>
          </div>
        </div>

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
            Semua 10 level terbuka! Bebas pilih level mana saja untuk dieksplorasi.
          </p>
        </header>

        {/* Winding 10-Level Map (All Unlocked!) */}
        <section aria-label="Jalur 10 level" className="py-2">
          <div className="max-w-md mx-auto space-y-4">
            {world.levels.map((lv, idx) => {
              const progKey = `${worldId}:${lv.level}`;
              const prog =
                hydrated && profile ? profile.levelProgress[progKey] : undefined;
              const stars = prog?.stars ?? 0;

              const offsets = [
                "justify-center",
                "justify-start pl-6 sm:pl-12",
                "justify-center",
                "justify-end pr-6 sm:pr-12",
              ];
              const alignClass = offsets[idx % offsets.length];

              return (
                <div key={lv.level} className={`flex items-center ${alignClass}`}>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedLevel(lv.level)}
                      aria-label={`Level ${lv.level}: ${lv.title}`}
                      className={`btn-3d relative w-20 h-20 rounded-full border-3 flex flex-col items-center justify-center font-display font-bold transition-transform ${
                        lv.isBoss
                          ? "bg-[var(--accent-orange)] border-[#2D3436] text-[#2B1704]"
                          : stars > 0
                            ? "bg-[var(--bg-surface)] border-[#2D3436] text-[var(--text-primary)]"
                            : "bg-[var(--primary)] border-[#2D3436] text-white"
                      }`}
                    >
                      {lv.isBoss ? (
                        <>
                          <Skull className="w-5 h-5" aria-hidden="true" />
                          <span className="text-sm leading-none mt-0.5">
                            Bos {lv.level}
                          </span>
                        </>
                      ) : (
                        <span className="text-2xl leading-none">{lv.level}</span>
                      )}

                      <div className="flex items-center gap-0.5 mt-1">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= stars
                                ? "text-[var(--accent-yellow)] fill-current"
                                : "text-black/25"
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </button>

                    <div className="max-w-[175px]">
                      <p className="font-display font-bold text-sm leading-snug">
                        {lv.title}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {lv.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Latihan Bebas for Gunung Kali */}
        {worldId === "perkalian" && (
          <section className="pt-2">
            <button
              type="button"
              onClick={() => setFreePracticeOpen(true)}
              className="btn-3d w-full min-h-[60px] rounded-[22px] border-2 border-[var(--border)] bg-[var(--bg-surface)] px-5 flex items-center justify-between gap-3 hover:border-[var(--primary)]"
            >
              <span className="flex items-center gap-3 text-left">
                <Sparkles
                  className="w-6 h-6 text-[var(--accent-orange)] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  <span className="font-display font-bold text-base block">
                    Latihan Bebas: Pilih Tabel Sendiri
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">
                    Cocok untuk latihan PR atau hafalan tabel perkalian tertentu
                  </span>
                </span>
              </span>
              <span className="font-display font-bold text-sm text-[var(--primary)] shrink-0">
                Pilih
              </span>
            </button>
          </section>
        )}
      </div>

      {/* Mode Picker Modal */}
      {selectedLevel !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pick-mode-title"
          className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-3 sm:p-4"
        >
          <div className="w-full max-w-lg rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 id="pick-mode-title" className="font-display text-xl font-bold">
                  Pilih Mode • Level {selectedLevel}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {world.levels.find((l) => l.level === selectedLevel)?.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLevel(null)}
                aria-label="Tutup pilihan mode"
                className="w-11 h-11 rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    router.push(`/main/${worldId}/${selectedLevel}?mode=${m.id}`)
                  }
                  className="btn-3d p-4 rounded-[20px] border-2 border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--primary)] text-left flex flex-col justify-between gap-2 min-h-[108px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-base">
                      {m.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[var(--primary)] text-white text-[11px] font-bold">
                      {m.badgeText}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {m.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Latihan Bebas Modal */}
      {freePracticeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="free-practice-title"
          className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-3 sm:p-4"
        >
          <div className="w-full max-w-md rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="free-practice-title"
                className="font-display text-xl font-bold"
              >
                Pilih Tabel Perkalian
              </h2>
              <button
                type="button"
                onClick={() => setFreePracticeOpen(false)}
                aria-label="Tutup latihan bebas"
                className="w-11 h-11 rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => {
                const active = chosenTables.includes(num);
                return (
                  <button
                    key={num}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTable(num)}
                    className={`btn-3d min-h-[50px] rounded-2xl border-2 font-display font-bold text-lg ${
                      active
                        ? "bg-[var(--accent-orange)] border-[#2D3436] text-[#2B1704]"
                        : "bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)]"
                    }`}
                  >
                    ×{num}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-[var(--text-secondary)] block">
                Mode Latihan
              </span>
              <div className="grid grid-cols-2 gap-2">
                {modes.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={chosenFreeMode === m.id}
                    onClick={() => setChosenFreeMode(m.id)}
                    className={`min-h-[46px] px-3 rounded-xl border-2 text-xs font-bold ${
                      chosenFreeMode === m.id
                        ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                        : "border-[var(--border)] bg-[var(--bg-elevated)]"
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                router.push(
                  `/main/perkalian/1?mode=${chosenFreeMode}&tabel=${chosenTables.join(",")}`
                )
              }
              className="btn-3d btn-3d-primary w-full min-h-[56px] rounded-[20px] font-display font-bold text-base inline-flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              Mulai Latihan Tabel {chosenTables.join(", ")}
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function WorldMapPage({
  params,
}: {
  params: Promise<{ nama: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-base)] p-6">
          <div className="max-w-3xl mx-auto h-48 rounded-[24px] bg-[var(--bg-surface)] animate-pulse" />
        </div>
      }
    >
      <WorldMapContent params={params} />
    </Suspense>
  );
}
