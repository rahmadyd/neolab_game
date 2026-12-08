"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Play, Skull, Star, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  getWorldStars,
  selectActiveProfile,
  useNeoLabStore,
} from "@/lib/store";
import type { KraepelinModeId } from "@/types/neolab";
import { getWorldById } from "@/worlds/catalog";

const KRAEPELIN_MODES: {
  id: KraepelinModeId;
  name: string;
  desc: string;
}[] = [
  {
    id: "tangga",
    name: "Tangga Neo",
    desc: "Kerjakan dari bawah ke atas, ambil angka satuannya.",
  },
  {
    id: "genap",
    name: "Hanya Genap",
    desc: "Angka genap (0, 2, 4, 6, 8) untuk latihan fokus ritme.",
  },
  {
    id: "balik",
    name: "Balik Arah",
    desc: "Tantangan seru mengerjakan kolom dari atas ke bawah.",
  },
];

export default function KraepelinMapPage() {
  const router = useRouter();
  const world = getWorldById("kraepelin")!;
  const hydrated = useNeoLabStore((s) => s.hydrated);
  const profile = useNeoLabStore(selectActiveProfile);

  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [chosenMode, setChosenMode] = useState<KraepelinModeId>("tangga");
  const [chosenLanes, setChosenLanes] = useState<5 | 8 | 10>(5);

  useEffect(() => {
    if (selectedLevel === null) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedLevel(null);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [selectedLevel]);

  const totalStars = hydrated ? getWorldStars(profile, "kraepelin") : 0;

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
          <p className="text-xs font-extrabold uppercase tracking-wide opacity-85">
            {world.operationLabel}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
            {world.name}
          </h1>
          <p className="text-sm font-semibold mt-1 opacity-90">
            Semua 10 level terbuka! Jumlahkan dua angka bertetangga dan ketik angka satuannya.
          </p>
        </header>

        {/* 10 Level Path (All Unlocked!) */}
        <section aria-label="Jalur 10 level Menara Kraepelin" className="py-2">
          <div className="max-w-md mx-auto space-y-4">
            {world.levels.map((lv, idx) => {
              const prog =
                hydrated && profile
                  ? profile.levelProgress[`kraepelin:${lv.level}`]
                  : undefined;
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
                      className={`btn-3d relative w-20 h-20 rounded-full border-3 flex flex-col items-center justify-center font-display font-bold ${
                        lv.isBoss
                          ? "bg-[var(--accent-orange)] border-[#2D3436] text-[#2B1704]"
                          : stars > 0
                            ? "bg-[var(--bg-surface)] border-[#2D3436] text-[var(--text-primary)]"
                            : "bg-[#5F6CFF] border-[#2D3436] text-white"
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

                    <div className="max-w-[180px]">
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
      </div>

      {/* Mode & Lajur Picker Modal */}
      {selectedLevel !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="kraepelin-modal-title"
          className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-3 sm:p-4"
        >
          <div className="w-full max-w-md rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2
                  id="kraepelin-modal-title"
                  className="font-display text-xl font-bold"
                >
                  Atur Menara • Level {selectedLevel}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {world.levels.find((l) => l.level === selectedLevel)?.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLevel(null)}
                aria-label="Tutup pengaturan level"
                className="w-11 h-11 rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-[var(--text-secondary)] block">
                Mode Bermain
              </span>
              <div className="space-y-2">
                {KRAEPELIN_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={chosenMode === m.id}
                    onClick={() => setChosenMode(m.id)}
                    className={`w-full p-3.5 rounded-[18px] border-2 text-left transition-colors ${
                      chosenMode === m.id
                        ? "border-[#5F6CFF] bg-[#5F6CFF]/12"
                        : "border-[var(--border)] bg-[var(--bg-elevated)]"
                    }`}
                  >
                    <p className="font-display font-bold text-sm">{m.name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{m.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-[var(--text-secondary)] block">
                Jumlah Lajur (Kolom)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {([5, 8, 10] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    aria-pressed={chosenLanes === cnt}
                    onClick={() => setChosenLanes(cnt)}
                    className={`min-h-[48px] rounded-[16px] border-2 font-display font-bold text-sm ${
                      chosenLanes === cnt
                        ? "border-[#5F6CFF] bg-[#5F6CFF] text-white"
                        : "border-[var(--border)] bg-[var(--bg-elevated)]"
                    }`}
                  >
                    {cnt} Lajur
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                router.push(
                  `/kraepelin/${selectedLevel}?mode=${chosenMode}&lajur=${chosenLanes}`
                )
              }
              className="btn-3d w-full min-h-[56px] rounded-[20px] bg-[#5F6CFF] border-2 border-[#3E49D6] text-white font-display font-bold text-base inline-flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              Mulai Tangga Neo
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
