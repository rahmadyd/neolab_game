"use client";

import { Suspense, use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Lightbulb,
  Pause,
  Play,
  Scale,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { FruitIcon } from "@/components/FruitIcon";
import { NeoBubble } from "@/components/NeoBubble";
import { SmartphoneFrame } from "@/components/SmartphoneFrame";
import { generateLogikaBatch } from "@/engine/logika";
import {
  playCorrectSound,
  playLevelCompleteSound,
  playWrongSound,
  triggerHaptic,
} from "@/lib/sound";
import { selectActiveProfile, useNeoLabStore } from "@/lib/store";
import type {
  LogikaGameId,
  LogikaQuestion,
  NeoExpression,
} from "@/types/neolab";
import { LOGIKA_GAMES } from "@/worlds/catalog";

const OPTION_PALETTE = [
  "bg-[#FFF9DB] text-[#2D2506] border-[#E7C220]",
  "bg-[#E8F4FF] text-[#14304A] border-[#8EC9F9]",
  "bg-[#E9FBF0] text-[#103821] border-[#7CE3A8]",
  "bg-[#F1EDFF] text-[#281E66] border-[#B4A4FA]",
];

function CubeStackVisual({ heights }: { heights: number[][] }) {
  const size = heights.length;
  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <div
        className="grid gap-2 p-3 rounded-2xl bg-[var(--bg-elevated)] border-2 border-[var(--border)]"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        role="img"
        aria-label="Tumpukan kubus per posisi"
      >
        {heights.flatMap((row, rIdx) =>
          row.map((h, cIdx) => (
            <div
              key={`${rIdx}-${cIdx}`}
              className="w-16 h-16 rounded-xl border-2 border-[#C79E0C] bg-[#FFF9DB] text-[#2D2506] flex flex-col items-center justify-center p-1"
            >
              <div className="flex flex-col-reverse gap-0.5">
                {Array.from({ length: h }).map((_, k) => (
                  <span
                    key={k}
                    className="w-7 h-2.5 rounded-sm bg-[#F9CA24] border border-[#2D2506]/40 block"
                  />
                ))}
              </div>
              <span className="text-[11px] font-display font-bold mt-0.5">
                {h} kubus
              </span>
            </div>
          ))
        )}
      </div>
      <p className="text-xs font-semibold text-[var(--text-secondary)]">
        Tiap kotak menunjukkan tumpukan kubus dari tampak atas.
      </p>
    </div>
  );
}

function ActiveLogikaPlay({
  gameId,
  level,
}: {
  gameId: LogikaGameId;
  level: number;
}) {
  const router = useRouter();
  const profile = useNeoLabStore(selectActiveProfile);
  const updateSettings = useNeoLabStore((s) => s.updateSettings);
  const recordLogikaCompletion = useNeoLabStore(
    (s) => s.recordLogikaCompletion
  );

  const gameDef = LOGIKA_GAMES.find((g) => g.id === gameId)!;
  const soundEnabled = profile?.settings.soundEnabled ?? true;
  const hapticsEnabled = profile?.settings.hapticsEnabled ?? true;

  const [questions] = useState<LogikaQuestion[]>(() =>
    generateLogikaBatch(gameId, level, gameDef.questionCount)
  );
  const [index, setIndex] = useState(0);
  const [hintTier, setHintTier] = useState<0 | 1 | 2 | 3>(0);
  const [maxHintTierUsed, setMaxHintTierUsed] = useState<0 | 1 | 2 | 3>(0);
  const [hadWrongThisQ, setHadWrongThisQ] = useState(false);
  const [correctFirstTryCount, setCorrectFirstTryCount] = useState(0);
  const [paused, setPaused] = useState(false);
  const [feedback, setFeedback] = useState<{
    status: "idle" | "correct" | "wrong";
    chosen: string;
  }>({ status: "idle", chosen: "" });
  const [neoState, setNeoState] = useState<{
    expression: NeoExpression;
    message: string;
  }>({
    expression: "berpikir",
    message:
      gameId === "timbangan-ajaib"
        ? 'Neo: "Amati kedua sisi timbangan! Pakai lampu kalau butuh petunjuk."'
        : 'Neo: "Santai saja, pikirkan pelan-pelan bareng Neo!"',
  });

  const sessionStartRef = useRef<number>(0);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    sessionStartRef.current = Date.now();
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPaused((p) => !p);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, []);

  const current = questions[index];

  const handleHintClick = () => {
    if (hintTier >= 3) return;
    const nextTier = (hintTier + 1) as 1 | 2 | 3;
    setHintTier(nextTier);
    setMaxHintTierUsed((m) => (nextTier > m ? nextTier : m));
    setNeoState({
      expression: "senang",
      message: `Neo: "Ini petunjuk tingkat ${nextTier} untuk membantumu!"`,
    });
  };

  const handleChoose = useCallback(
    (opt: string) => {
      if (!current || paused || feedback.status === "correct") return;

      if (opt === current.correctAnswer) {
        playCorrectSound(soundEnabled);
        triggerHaptic(hapticsEnabled, 12);
        const nextFirstTry = hadWrongThisQ
          ? correctFirstTryCount
          : correctFirstTryCount + 1;
        setCorrectFirstTryCount(nextFirstTry);
        setFeedback({ status: "correct", chosen: opt });
        setNeoState({
          expression: "bangga",
          message: 'Neo: "Tepat sekali! Nalar kamu tajam!"',
        });

        advanceTimerRef.current = setTimeout(() => {
          if (index + 1 >= questions.length) {
            const elapsedSec = Math.max(
              8,
              Math.round(
                (Date.now() - (sessionStartRef.current || Date.now())) / 1000
              )
            );
            const res = recordLogikaCompletion({
              gameId,
              level,
              totalQuestions: questions.length,
              correctFirstTryCount: nextFirstTry,
              maxHintTierUsed,
              durationSec: elapsedSec,
              featuredSolutionSteps: current.solutionSteps,
              featuredQuestionSummary: current.promptTitle,
              featuredRows: current.rows,
              featuredTargetFruit: current.targetFruit,
              featuredCorrectAnswer: current.correctAnswer,
            });
            playLevelCompleteSound(soundEnabled, res.starsEarned);
            router.push("/logika/hasil");
          } else {
            setIndex((i) => i + 1);
            setHintTier(0);
            setHadWrongThisQ(false);
            setFeedback({ status: "idle", chosen: "" });
            setNeoState({
              expression: "berpikir",
              message: 'Neo: "Soal berikutnya! Santai saja, pikirkan pelan-pelan."',
            });
          }
        }, 650);
      } else {
        playWrongSound(soundEnabled);
        triggerHaptic(hapticsEnabled, [18, 28, 18]);
        setHadWrongThisQ(true);
        setFeedback({ status: "wrong", chosen: opt });
        setNeoState({
          expression: "sedih",
          message:
            'Neo: "Belum pas! Coba lagi atau ketuk lampu Petunjuk ya."',
        });
      }
    },
    [
      correctFirstTryCount,
      current,
      feedback.status,
      gameId,
      hadWrongThisQ,
      hapticsEnabled,
      index,
      level,
      maxHintTierUsed,
      paused,
      questions.length,
      recordLogikaCompletion,
      router,
      soundEnabled,
    ]
  );

  useEffect(() => {
    if (!current || paused || feedback.status === "correct") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const idx = ["1", "2", "3", "4"].indexOf(e.key);
      if (idx !== -1 && current.options[idx]) {
        e.preventDefault();
        handleChoose(current.options[idx]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, feedback.status, handleChoose, paused]);

  if (!current) return null;

  return (
    <SmartphoneFrame>
      <BackgroundMusic track="game" />
      <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-base)] text-[var(--text-primary)]">
      {/* Top Bar (No Timer!) */}
      <header className="w-full max-w-2xl mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link
            href="/dunia/logika"
            aria-label="Keluar ke Kota Logika"
            className="btn-3d w-12 h-12 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-surface)] flex items-center justify-center"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setPaused(true)}
            aria-label="Jeda teka-teki"
            className="btn-3d w-12 h-12 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-surface)] flex items-center justify-center"
          >
            <Pause className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-4 min-h-[44px] rounded-full bg-[#F9CA24] border-2 border-[#C79E0C] text-[#2D2506] font-display font-bold text-xs sm:text-sm flex items-center">
          {gameDef.name} • Lv {level} ({index + 1}/{questions.length})
        </div>

        <button
          type="button"
          onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
          aria-label={soundEnabled ? "Matikan suara" : "Nyalakan suara"}
          className="w-11 h-11 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-surface)] flex items-center justify-center"
        >
          {soundEnabled ? (
            <Volume2 className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
          ) : (
            <VolumeX className="w-5 h-5 text-[var(--text-secondary)]" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Main Puzzle Canvas */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-3 flex flex-col justify-between gap-4">
        <div className="flex justify-center">
          <NeoBubble
            compact
            expression={neoState.expression}
            equipped={profile?.equipped}
            message={neoState.message}
          />
        </div>

        {/* Puzzle Card */}
        <section
          aria-label="Area teka-teki"
          className={`rounded-[26px] border-3 p-5 sm:p-6 space-y-5 transition-colors ${
            feedback.status === "correct"
              ? "border-[var(--success)] bg-[var(--success-soft)]"
              : feedback.status === "wrong"
                ? "border-[var(--try-again)] bg-[var(--try-again-soft)] animate-neo-wiggle"
                : "border-[var(--border)] bg-[var(--bg-surface)]"
          }`}
        >
          <h1 className="font-display text-xl sm:text-2xl font-bold text-center">
            {current.promptTitle}
          </h1>

          {/* Timbangan Ajaib */}
          {current.rows && (
            <div className="space-y-3">
              {current.rows.map((row, rIdx) => (
                <div
                  key={rIdx}
                  className="rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-elevated)] px-3 sm:px-5 py-3 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    {row.leftFruits.map((fr, fIdx) => (
                      <span key={fIdx} className="inline-flex items-center gap-1.5">
                        {fIdx > 0 && (
                          <span className="font-display font-bold text-lg text-[var(--text-secondary)]">
                            +
                          </span>
                        )}
                        <FruitIcon fruit={fr} size={38} />
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 text-[var(--text-secondary)] shrink-0">
                    <Scale className="w-5 h-5 text-[#B58B00]" aria-hidden="true" />
                    <span className="font-display font-bold text-xl">=</span>
                  </div>

                  <div className="min-w-[54px] h-12 px-3 rounded-xl bg-[var(--bg-surface)] border-2 border-[var(--border)] flex items-center justify-center font-display font-bold text-2xl tabular-nums">
                    {row.rightValue}
                  </div>
                </div>
              ))}

              {current.targetFruit && (
                <div className="pt-2 flex items-center justify-center gap-3">
                  <FruitIcon fruit={current.targetFruit} size={46} />
                  <span className="font-display font-bold text-2xl">=</span>
                  <span className="w-16 h-14 rounded-2xl border-3 border-[#C79E0C] bg-[#F9CA24]/30 flex items-center justify-center font-display font-bold text-2xl">
                    ?
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Pola Angka */}
          {current.sequence && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 py-4">
              {current.sequence.map((val, idx) =>
                val === null ? (
                  <div
                    key={idx}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-3 border-[#C79E0C] bg-[#F9CA24] text-[#2D2506] flex items-center justify-center font-display text-3xl font-bold animate-pulse"
                    aria-label="Kotak kosong"
                  >
                    ?
                  </div>
                ) : (
                  <div
                    key={idx}
                    className="min-w-[60px] sm:min-w-[72px] h-16 sm:h-20 px-3 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-elevated)] flex items-center justify-center font-display text-2xl sm:text-3xl font-bold tabular-nums"
                  >
                    {val}
                  </div>
                )
              )}
            </div>
          )}

          {/* Kotak Ajaib 3x3 */}
          {current.magicGrid && (
            <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto py-2">
              {current.magicGrid.map((val, idx) => (
                <div
                  key={idx}
                  className={`h-16 rounded-2xl border-2 flex items-center justify-center font-display text-2xl font-bold tabular-nums ${
                    val === null
                      ? "border-[#C79E0C] bg-[#F9CA24] text-[#2D2506] animate-pulse"
                      : "border-[var(--border)] bg-[var(--bg-elevated)]"
                  }`}
                >
                  {val === null ? "?" : val}
                </div>
              ))}
            </div>
          )}

          {/* Sudoku Mini 4x4 / 6x6 */}
          {current.sudokuGrid && (
            <div
              className="grid gap-1.5 max-w-[290px] mx-auto py-2"
              style={{
                gridTemplateColumns: `repeat(${current.sudokuGrid.size}, minmax(0, 1fr))`,
              }}
            >
              {current.sudokuGrid.cells.map((val, idx) => {
                const isTarget = idx === current.sudokuGrid?.highlightIndex;
                return (
                  <div
                    key={idx}
                    className={`h-11 sm:h-12 rounded-xl border-2 flex items-center justify-center font-display text-lg font-bold tabular-nums ${
                      isTarget
                        ? "border-[#C79E0C] bg-[#F9CA24] text-[#2D2506] animate-pulse"
                        : "border-[var(--border)] bg-[var(--bg-elevated)]"
                    }`}
                  >
                    {isTarget ? "?" : val ?? ""}
                  </div>
                );
              })}
            </div>
          )}

          {/* Pohon Angka */}
          {current.pohon && (
            <div className="flex flex-col items-center gap-3 py-2">
              <div
                className={`w-24 h-16 rounded-2xl border-2 flex items-center justify-center font-display text-2xl font-bold ${
                  current.pohon.top === null
                    ? "border-[#C79E0C] bg-[#F9CA24] text-[#2D2506] animate-pulse"
                    : "border-[var(--border)] bg-[var(--bg-elevated)]"
                }`}
              >
                {current.pohon.top === null ? "?" : current.pohon.top}
              </div>
              <span className="font-display font-bold text-lg text-[var(--text-secondary)]">
                ({current.pohon.op})
              </span>
              <div className="flex items-center gap-6">
                <div className="w-20 h-14 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-elevated)] flex items-center justify-center font-display text-2xl font-bold">
                  {current.pohon.left}
                </div>
                <div
                  className={`w-20 h-14 rounded-2xl border-2 flex items-center justify-center font-display text-2xl font-bold ${
                    current.pohon.right === null
                      ? "border-[#C79E0C] bg-[#F9CA24] text-[#2D2506] animate-pulse"
                      : "border-[var(--border)] bg-[var(--bg-elevated)]"
                  }`}
                >
                  {current.pohon.right === null ? "?" : current.pohon.right}
                </div>
              </div>
            </div>
          )}

          {/* Hitung Kubus */}
          {current.cubeHeights && (
            <CubeStackVisual heights={current.cubeHeights} />
          )}

          {/* Expression or Story Cards (Cari Tanda, Benar/Bohong, Target 24, Cerita) */}
          {current.expressionPrompt && (
            <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-center font-display text-2xl sm:text-3xl font-bold">
              {current.expressionPrompt}
            </div>
          )}
          {current.storyBody && (
            <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-center text-base sm:text-lg font-bold leading-relaxed">
              {current.storyBody}
            </div>
          )}

          {/* Live feedback + 3-tier Lightbulb Hint */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleHintClick}
                disabled={hintTier >= 3}
                className="btn-3d px-4 min-h-[46px] rounded-full border-2 border-[#C79E0C] bg-[#FFF9DB] text-[#2D2506] font-display font-bold text-sm inline-flex items-center gap-2 disabled:opacity-60"
              >
                <Lightbulb className="w-5 h-5 text-[#D98200]" aria-hidden="true" />
                <span>
                  {hintTier === 0
                    ? "Petunjuk (0/3)"
                    : hintTier < 3
                      ? `Petunjuk Lanjut (${hintTier}/3)`
                      : "Semua Petunjuk Terbuka (3/3)"}
                </span>
              </button>

              <div aria-live="polite" className="text-sm font-display font-bold">
                {feedback.status === "correct" && (
                  <span className="inline-flex items-center gap-1 text-[var(--success-text)]">
                    <Check className="w-5 h-5" aria-hidden="true" />
                    Benar!
                  </span>
                )}
                {feedback.status === "wrong" && (
                  <span className="text-[var(--try-again-text)]">
                    Coba pilihan lain ya!
                  </span>
                )}
              </div>
            </div>

            {hintTier > 0 && (
              <div className="rounded-2xl border-2 border-[#F9CA24] bg-[#FFFDF0] text-[#2D2506] p-3.5 space-y-1.5 text-sm font-semibold">
                {current.hints.slice(0, hintTier).map((h, i) => (
                  <p key={i}>
                    <span className="font-bold">Tingkat {i + 1}:</span> {h}
                  </p>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Big Choice Buttons */}
        <section
          aria-label="Pilihan jawaban"
          className="grid grid-cols-2 gap-3 max-w-md mx-auto w-full pb-3"
        >
          {current.options.map((opt, idx) => (
            <button
              key={`${opt}-${idx}`}
              type="button"
              disabled={feedback.status === "correct"}
              onClick={() => handleChoose(opt)}
              className={`btn-3d min-h-[66px] px-3 rounded-[20px] border-2 font-display text-lg sm:text-2xl font-bold tabular-nums flex items-center justify-center text-center ${
                OPTION_PALETTE[idx % OPTION_PALETTE.length]
              }`}
            >
              {opt}
            </button>
          ))}
        </section>
      </main>

      {/* Pause Modal */}
      {paused && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lg-pause-title"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-6 space-y-4 text-center">
            <h2 id="lg-pause-title" className="font-display text-2xl font-bold">
              Jeda Sebentar
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Tidak ada timer di Kota Logika. Santai saja saat berpikir!
            </p>
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="btn-3d w-full min-h-[54px] rounded-[20px] bg-[#F9CA24] border-2 border-[#C79E0C] text-[#2D2506] font-display font-bold inline-flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              Lanjutkan
            </button>
            <Link
              href="/dunia/logika"
              className="block w-full min-h-[48px] leading-[48px] rounded-[18px] border-2 border-[var(--border)] bg-[var(--bg-elevated)] font-display font-bold text-sm"
            >
              Kembali ke Kota Logika
            </Link>
          </div>
        </div>
      )}
      </div>
    </SmartphoneFrame>
  );
}

function LogikaPlayGate({
  params,
}: {
  params: Promise<{ game: string; level: string }>;
}) {
  const { game, level } = use(params);
  const hydrated = useNeoLabStore((s) => s.hydrated);

  const validGame = LOGIKA_GAMES.find((g) => g.id === game);
  const levelNum = Math.max(1, Math.min(10, Number(level) || 1));

  if (!validGame) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center p-6">
        <div className="rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-6 text-center space-y-4 max-w-sm w-full">
          <h1 className="font-display text-xl font-bold">
            Mini game tidak ditemukan
          </h1>
          <Link
            href="/dunia/logika"
            className="btn-3d inline-flex items-center justify-center w-full min-h-[52px] rounded-[18px] bg-[#F9CA24] text-[#2D2506] font-display font-bold"
          >
            Kembali ke Kota Logika
          </Link>
        </div>
      </div>
    );
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center p-6">
        <div className="w-full max-w-md h-64 rounded-[26px] bg-[var(--bg-surface)] animate-pulse" />
      </div>
    );
  }

  return <ActiveLogikaPlay gameId={validGame.id} level={levelNum} />;
}

export default function LogikaPlayPage({
  params,
}: {
  params: Promise<{ game: string; level: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center font-bold">
          Menyiapkan teka-teki...
        </div>
      }
    >
      <LogikaPlayGate params={params} />
    </Suspense>
  );
}
