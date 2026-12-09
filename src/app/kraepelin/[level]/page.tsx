"use client";

import { Suspense, use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { NeoBubble } from "@/components/NeoBubble";
import { SmartphoneFrame } from "@/components/SmartphoneFrame";
import { TimerBar } from "@/components/TimerBar";
import {
  generateKraepelinLane,
  getKraepelinLaneDurationSec,
} from "@/engine/kraepelin";
import {
  playCorrectSound,
  playLevelCompleteSound,
  playWrongSound,
  triggerHaptic,
} from "@/lib/sound";
import { selectActiveProfile, useNeoLabStore } from "@/lib/store";
import type {
  KraepelinAttempt,
  KraepelinLane,
  KraepelinModeId,
} from "@/types/neolab";

const KEYPAD_ROW_1 = [1, 2, 3, 4, 5];
const KEYPAD_ROW_2 = [6, 7, 8, 9, 0];

function ActiveKraepelinPlay({
  level,
  mode,
  laneCount,
}: {
  level: number;
  mode: KraepelinModeId;
  laneCount: 5 | 8 | 10;
}) {
  const router = useRouter();
  const profile = useNeoLabStore(selectActiveProfile);
  const updateSettings = useNeoLabStore((s) => s.updateSettings);
  const recordKraepelinCompletion = useNeoLabStore(
    (s) => s.recordKraepelinCompletion
  );

  const laneDurationSec = getKraepelinLaneDurationSec(level, profile?.grade);
  const soundEnabled = profile?.settings.soundEnabled ?? true;
  const hapticsEnabled = profile?.settings.hapticsEnabled ?? true;

  const [lanes, setLanes] = useState<KraepelinLane[]>(() =>
    Array.from({ length: laneCount }, (_, i) =>
      generateKraepelinLane(i, level, mode, 30)
    )
  );
  const [laneIdx, setLaneIdx] = useState(0);
  const [pairIdx, setPairIdx] = useState(0);
  const [laneAnswers, setLaneAnswers] = useState<
    Record<number, KraepelinAttempt[]>
  >({});
  const [remainingSec, setRemainingSec] = useState(laneDurationSec);
  const [paused, setPaused] = useState(false);
  const [switchingBanner, setSwitchingBanner] = useState(false);

  const sessionStartRef = useRef<number>(0);
  const finishedRef = useRef<boolean>(false);

  useEffect(() => {
    sessionStartRef.current = Date.now();
  }, []);

  const finishSession = useCallback(
    (finalAnswers: Record<number, KraepelinAttempt[]>) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const laneCorrectCounts: number[] = [];
      const laneTotalCounts: number[] = [];
      for (let i = 0; i < laneCount; i++) {
        const list = finalAnswers[i] ?? [];
        laneTotalCounts.push(list.length);
        laneCorrectCounts.push(list.filter((a) => a.correct).length);
      }
      const elapsedSec = Math.max(
        10,
        Math.round((Date.now() - (sessionStartRef.current || Date.now())) / 1000)
      );
      const res = recordKraepelinCompletion({
        level,
        mode,
        laneCount,
        laneDurationSec,
        laneCorrectCounts,
        laneTotalCounts,
        durationSec: elapsedSec,
      });
      playLevelCompleteSound(soundEnabled, res.starsEarned);
      router.push("/kraepelin/hasil");
    },
    [
      laneCount,
      laneDurationSec,
      level,
      mode,
      recordKraepelinCompletion,
      router,
      soundEnabled,
    ]
  );

  // Lane countdown
  useEffect(() => {
    if (paused || switchingBanner || finishedRef.current) return;
    const interval = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [paused, switchingBanner]);

  // Trigger lane switch or session finish when timer hits 0
  useEffect(() => {
    if (remainingSec !== 0 || finishedRef.current) return;
    if (laneIdx + 1 >= laneCount) {
      const doneTimer = setTimeout(() => {
        finishSession(laneAnswers);
      }, 0);
      return () => clearTimeout(doneTimer);
    }
    const showTimer = setTimeout(() => {
      setSwitchingBanner(true);
    }, 0);
    return () => clearTimeout(showTimer);
  }, [finishSession, laneAnswers, laneCount, laneIdx, remainingSec]);

  // Complete transition after 850ms banner
  useEffect(() => {
    if (!switchingBanner) return;
    const nextTimer = setTimeout(() => {
      setLaneIdx((i) => i + 1);
      setPairIdx(0);
      setRemainingSec(laneDurationSec);
      setSwitchingBanner(false);
    }, 850);
    return () => clearTimeout(nextTimer);
  }, [laneDurationSec, switchingBanner]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPaused((p) => !p);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, []);

  const currentLane = lanes[laneIdx];

  const handleDigitTap = useCallback(
    (digit: number) => {
      if (paused || switchingBanner || finishedRef.current || !currentLane) {
        return;
      }
      if (pairIdx >= currentLane.expectedAnswers.length) {
        // Extend lane smoothly if fast child finishes 30 pairs in one lane
        setLanes((prev) =>
          prev.map((ln, idx) =>
            idx === laneIdx
              ? generateKraepelinLane(idx, level, mode, ln.expectedAnswers.length + 20)
              : ln
          )
        );
        return;
      }

      const idxA =
        mode === "balik" ? pairIdx : currentLane.digits.length - 1 - pairIdx;
      const idxB =
        mode === "balik" ? pairIdx + 1 : currentLane.digits.length - 2 - pairIdx;
      const a = currentLane.digits[idxA];
      const b = currentLane.digits[idxB];
      const op = currentLane.ops[pairIdx];
      const correctDigit = currentLane.expectedAnswers[pairIdx];
      const isCorrect = digit === correctDigit;

      if (isCorrect) {
        playCorrectSound(soundEnabled);
        triggerHaptic(hapticsEnabled, 10);
      } else {
        playWrongSound(soundEnabled);
        triggerHaptic(hapticsEnabled, [15, 25, 15]);
      }

      const attempt: KraepelinAttempt = {
        laneIndex: laneIdx,
        pairIndex: pairIdx,
        a,
        b,
        op,
        userDigit: digit,
        correctDigit,
        correct: isCorrect,
      };

      setLaneAnswers((prev) => ({
        ...prev,
        [laneIdx]: [...(prev[laneIdx] ?? []), attempt],
      }));
      setPairIdx((p) => p + 1);
    },
    [currentLane, hapticsEnabled, laneIdx, level, mode, pairIdx, paused, soundEnabled, switchingBanner]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigitTap(Number(e.key));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleDigitTap]);

  const currentLaneAttempts = laneAnswers[laneIdx] ?? [];

  // Build visible 5-number vertical window around active pair
  // In normal mode (bottom-to-top), digits are indexed 0 (top) .. N (bottom), active pair is (upperIdx, lowerIdx)
  const visibleWindow = (() => {
    if (!currentLane) return [];
    const totalDigits = currentLane.digits.length;
    if (mode === "balik") {
      // Top-to-bottom: pairIdx connects digits[pairIdx] and digits[pairIdx+1]
      const start = Math.max(0, pairIdx - 1);
      const end = Math.min(totalDigits - 1, start + 4);
      const rows = [];
      for (let d = start; d <= end; d++) {
        rows.push({
          digitIndex: d,
          digit: currentLane.digits[d],
          pairBelowIndex: d < end ? d : null,
        });
      }
      return rows;
    }
    // Normal bottom-to-top: pairIdx connects lowerIdx = totalDigits - 1 - pairIdx & upperIdx = lowerIdx - 1
    const lowerIdx = totalDigits - 1 - pairIdx;
    const upperIdx = lowerIdx - 1;
    const windowTop = Math.max(0, upperIdx - 2);
    const windowBottom = Math.min(totalDigits - 1, windowTop + 4);
    const rows = [];
    for (let d = windowTop; d <= windowBottom; d++) {
      // Gap below digit d corresponds to pair p where upperIdx == d
      const gapPair = totalDigits - 2 - d;
      rows.push({
        digitIndex: d,
        digit: currentLane.digits[d],
        pairBelowIndex: gapPair >= 0 && gapPair < currentLane.expectedAnswers.length ? gapPair : null,
      });
    }
    return rows;
  })();

  return (
    <SmartphoneFrame>
      <BackgroundMusic track="game" />
      <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-base)] text-[var(--text-primary)]">
      {/* Focus Header */}
      <header className="w-full max-w-xl mx-auto px-4 pt-4 pb-2 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              href="/dunia/kraepelin"
              aria-label="Keluar dari Menara Kraepelin"
              className="btn-3d w-12 h-12 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-surface)] flex items-center justify-center"
            >
              <X className="w-6 h-6" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setPaused(true)}
              aria-label="Jeda Menara Kraepelin"
              className="btn-3d w-12 h-12 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-surface)] flex items-center justify-center"
            >
              <Pause className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="px-4 min-h-[44px] rounded-full bg-[#5F6CFF] text-white font-display font-bold text-sm sm:text-base flex items-center tabular-nums">
            Lajur {laneIdx + 1} / {laneCount}
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
            aria-label={soundEnabled ? "Matikan suara" : "Nyalakan suara"}
            className="w-11 h-11 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-surface)] flex items-center justify-center"
          >
            {soundEnabled ? (
              <Volume2 className="w-5 h-5 text-[#5F6CFF]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-5 h-5 text-[var(--text-secondary)]" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1">
            <TimerBar remainingSec={remainingSec} totalSec={laneDurationSec} />
          </div>
          <span className="font-display font-bold text-sm tabular-nums w-10 text-right">
            {remainingSec}d
          </span>
        </div>
      </header>

      {/* Main Column & Keypad */}
      <main className="flex-1 w-full max-w-xl mx-auto px-4 py-2 flex flex-col justify-between gap-3">
        <div className="flex justify-center">
          <NeoBubble
            compact
            expression={switchingBanner ? "semangat" : "senang"}
            equipped={profile?.equipped}
            message={
              switchingBanner
                ? 'Neo: "Pindah lajur! Siap di kolom baru!"'
                : level >= 7 && level <= 8
                  ? 'Neo: "Ambil satuan atau selisih dua angka aktif!"'
                  : level >= 9
                    ? 'Neo: "Ketik angka satuan hasil perkaliannya!"'
                    : 'Neo: "Fokus satu langkah, ketik angka satuannya!"'
            }
          />
        </div>

        {/* Vertical Number Ladder */}
        <section
          aria-label="Tangga angka Kraepelin"
          className="flex-1 flex items-center justify-center"
        >
          {switchingBanner ? (
            <div className="rounded-[26px] border-3 border-[#5F6CFF] bg-[var(--bg-surface)] px-8 py-12 text-center animate-neo-pop">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#5F6CFF]">
                Pindah lajur!
              </p>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Lanjut ke Lajur {laneIdx + 2} dari {laneCount}
              </p>
            </div>
          ) : (
            <div className="w-full max-w-[270px] rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] px-5 py-4 space-y-1">
              {visibleWindow.map((row, rowPos) => {
                const gapPairIdx = row.pairBelowIndex;
                const isActiveGap = gapPairIdx === pairIdx;
                const answeredAtt =
                  gapPairIdx !== null
                    ? currentLaneAttempts.find((a) => a.pairIndex === gapPairIdx)
                    : undefined;
                const opForGap =
                  gapPairIdx !== null ? currentLane?.ops[gapPairIdx] : undefined;

                // Highlight digits belonging to active pair
                const isUpperOfActive = gapPairIdx === pairIdx;
                const prevRowGap =
                  rowPos > 0 ? visibleWindow[rowPos - 1].pairBelowIndex : null;
                const isLowerOfActive = prevRowGap === pairIdx;
                const inActivePair = isUpperOfActive || isLowerOfActive;

                return (
                  <div key={row.digitIndex}>
                    <div
                      className={`h-11 rounded-2xl flex items-center justify-center font-display text-3xl font-bold tabular-nums transition-colors ${
                        inActivePair
                          ? "bg-[#5F6CFF] text-white"
                          : "text-[var(--text-primary)]"
                      }`}
                    >
                      {row.digit}
                    </div>

                    {rowPos < visibleWindow.length - 1 && (
                      <div className="h-7 flex items-center justify-between px-3 text-xs font-display font-bold">
                        <span className="text-[#5F6CFF] w-5 text-center">
                          {isActiveGap ? opForGap : ""}
                        </span>

                        {isActiveGap ? (
                          <span className="px-3 py-0.5 rounded-full bg-[#5F6CFF]/15 text-[#5F6CFF] text-xs font-bold">
                            satuan = ?
                          </span>
                        ) : answeredAtt ? (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs ${
                              answeredAtt.correct
                                ? "bg-[var(--success-soft)] text-[var(--success-text)]"
                                : "bg-[var(--try-again-soft)] text-[var(--try-again-text)]"
                            }`}
                          >
                            {answeredAtt.correct ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                {answeredAtt.userDigit}
                              </>
                            ) : (
                              <>
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                                {answeredAtt.userDigit} (benar{" "}
                                {answeredAtt.correctDigit})
                              </>
                            )}
                          </span>
                        ) : (
                          <span className="text-[var(--border)]">•</span>
                        )}

                        <span className="w-5" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Single-tap 5x2 Keypad (0-9, no OK button) */}
        <section
          aria-label="Keypad angka cepat"
          className="w-full max-w-md mx-auto space-y-2 pb-3"
        >
          <div className="grid grid-cols-5 gap-2">
            {KEYPAD_ROW_1.map((num) => (
              <button
                key={num}
                type="button"
                disabled={paused || switchingBanner}
                onClick={() => handleDigitTap(num)}
                className="btn-3d min-h-[58px] rounded-[18px] border-2 border-[#C5CBFF] bg-[#EEF0FF] text-[#1E246E] font-display text-2xl font-bold tabular-nums disabled:opacity-50"
              >
                {num}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {KEYPAD_ROW_2.map((num) => (
              <button
                key={num}
                type="button"
                disabled={paused || switchingBanner}
                onClick={() => handleDigitTap(num)}
                className="btn-3d min-h-[58px] rounded-[18px] border-2 border-[#C5CBFF] bg-[#EEF0FF] text-[#1E246E] font-display text-2xl font-bold tabular-nums disabled:opacity-50"
              >
                {num}
              </button>
            ))}
          </div>
          <p className="text-center text-xs font-semibold text-[var(--text-secondary)]">
            Satu ketukan langsung masuk! Di komputer bisa langsung tekan tombol angka 0-9.
          </p>
        </section>
      </main>

      {/* Pause Modal */}
      {paused && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="kr-pause-title"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-6 space-y-4 text-center">
            <h2 id="kr-pause-title" className="font-display text-2xl font-bold">
              Istirahat Sebentar
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Waktu lajur berhenti sementara. Tekan Lanjutkan kalau siap lagi!
            </p>
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="btn-3d w-full min-h-[54px] rounded-[20px] bg-[#5F6CFF] border-2 border-[#3E49D6] text-white font-display font-bold inline-flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              Lanjutkan
            </button>
            <Link
              href="/dunia/kraepelin"
              className="block w-full min-h-[48px] leading-[48px] rounded-[18px] border-2 border-[var(--border)] bg-[var(--bg-elevated)] font-display font-bold text-sm"
            >
              Kembali ke Menara Kraepelin
            </Link>
          </div>
        </div>
      )}
      </div>
    </SmartphoneFrame>
  );
}

function KraepelinPlayGate({
  params,
}: {
  params: Promise<{ level: string }>;
}) {
  const { level } = use(params);
  const searchParams = useSearchParams();
  const hydrated = useNeoLabStore((s) => s.hydrated);

  const modeRaw = searchParams.get("mode") as KraepelinModeId | null;
  const mode: KraepelinModeId =
    modeRaw === "genap" || modeRaw === "balik" ? modeRaw : "tangga";

  const lajurRaw = Number(searchParams.get("lajur"));
  const laneCount: 5 | 8 | 10 =
    lajurRaw === 8 ? 8 : lajurRaw === 10 ? 10 : 5;

  const levelNum = Math.max(1, Math.min(10, Number(level) || 1));

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center p-6">
        <div className="w-full max-w-md h-64 rounded-[26px] bg-[var(--bg-surface)] animate-pulse" />
      </div>
    );
  }

  return (
    <ActiveKraepelinPlay
      level={levelNum}
      mode={mode}
      laneCount={laneCount}
    />
  );
}

export default function KraepelinPlayPage({
  params,
}: {
  params: Promise<{ level: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center font-bold">
          Menyiapkan Menara Kraepelin...
        </div>
      }
    >
      <KraepelinPlayGate params={params} />
    </Suspense>
  );
}
