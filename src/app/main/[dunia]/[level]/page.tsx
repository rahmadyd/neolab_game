"use client";

import { Suspense, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  Flame,
  HelpCircle,
  Keyboard,
  Lightbulb,
  Pause,
  Play,
  Star,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { NeoBubble } from "@/components/NeoBubble";
import { NumericKeypad } from "@/components/NumericKeypad";
import { SmartphoneFrame } from "@/components/SmartphoneFrame";
import { TimerBar } from "@/components/TimerBar";
import { VisualHelpModal } from "@/components/VisualHelpModal";
import { buildQuestion, generateLevelQuestions } from "@/engine/generator";
import { evaluateKidAdaptive } from "@/engine/scoring";
import {
  playCorrectSound,
  playLevelCompleteSound,
  playWrongSound,
  triggerHaptic,
} from "@/lib/sound";
import { selectActiveProfile, useNeoLabStore } from "@/lib/store";
import type {
  AttemptRecord,
  ClassicWorldId,
  GeneratedQuestion,
  ModeId,
  NeoExpression,
} from "@/types/neolab";
import { getWorldById, isClassicWorldId } from "@/worlds/catalog";

const CHOICE_COLORS = [
  "bg-[#E8F4FF] text-[#14304A] border-[#8EC9F9]",
  "bg-[#E9FBF0] text-[#103821] border-[#7CE3A8]",
  "bg-[#FFF5E5] text-[#452704] border-[#FFC470]",
  "bg-[#F1EDFF] text-[#281E66] border-[#B4A4FA]",
];

interface PlayParams {
  worldId: ClassicWorldId;
  level: number;
  mode: ModeId;
  selectedTables?: number[];
}

function ActiveGameRunner({
  worldId,
  level,
  mode,
  selectedTables,
}: PlayParams) {
  const router = useRouter();
  const profile = useNeoLabStore(selectActiveProfile);
  const updateSettings = useNeoLabStore((s) => s.updateSettings);
  const recordLevelCompletion = useNeoLabStore((s) => s.recordLevelCompletion);

  const world = getWorldById(worldId)!;
  const levelCfg =
    world.levels.find((l) => l.level === level) ?? world.levels[0];
  const isFreePractice = Boolean(selectedTables && selectedTables.length > 0);
  const totalDurationSec = levelCfg?.durationSec ?? 60;
  const questionCount = levelCfg?.questionCount ?? 10;

  const [questions, setQuestions] = useState<GeneratedQuestion[]>(() =>
    generateLevelQuestions({
      worldId,
      level,
      mode,
      count: questionCount,
      factStats: profile?.factStats ?? {},
      selectedTables,
    })
  );

  const [index, setIndex] = useState(0);
  const [numericInput, setNumericInput] = useState("");
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  const [consecutiveWrong, setConsecutiveWrong] = useState(0);
  const [adaptiveOffset, setAdaptiveOffset] = useState(0);
  const [remainingSec, setRemainingSec] = useState(totalDurationSec);
  const [paused, setPaused] = useState(false);
  const [timeUpBanner, setTimeUpBanner] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const [usedHintThisQ, setUsedHintThisQ] = useState(false);
  const [visualHelpOpen, setVisualHelpOpen] = useState(false);
  const [breakReminderOpen, setBreakReminderOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    status: "idle" | "correct" | "wrong";
    correctAnswer: string;
  }>({ status: "idle", correctAnswer: "" });
  const [neoState, setNeoState] = useState<{
    expression: NeoExpression;
    message: string;
  }>({
    expression: "semangat",
    message: 'Neo: "Kamu pasti bisa! Ayo mulai!"',
  });

  const soundEnabled = profile?.settings.soundEnabled ?? true;
  const hapticsEnabled = profile?.settings.hapticsEnabled ?? true;
  const smartphoneMode = profile?.settings.smartphoneMode ?? false;
  const showKeypadOnDesktop =
    smartphoneMode || (profile?.settings.showKeypadOnDesktop ?? false);
  const isCalculatorMode = mode !== "hilang";

  const questionStartRef = useRef<number>(0);
  const sessionStartRef = useRef<number>(0);
  const finishedRef = useRef<boolean>(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const now = Date.now();
    questionStartRef.current = now;
    sessionStartRef.current = now;
  }, []);

  // 15-minute gentle break reminder check
  useEffect(() => {
    const checkBreak = setInterval(() => {
      if (
        sessionStartRef.current > 0 &&
        Date.now() - sessionStartRef.current >= 15 * 60 * 1000
      ) {
        setBreakReminderOpen(true);
      }
    }, 30000);
    return () => clearInterval(checkBreak);
  }, []);

  const finishAndGoToResult = useCallback(
    (finalAttempts: AttemptRecord[], finalBestCombo: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);

      const elapsedSec = Math.max(
        5,
        Math.round((Date.now() - (sessionStartRef.current || Date.now())) / 1000)
      );
      const res = recordLevelCompletion({
        worldId,
        level,
        mode,
        isFreePractice,
        selectedTables,
        durationSec: elapsedSec,
        bestCombo: finalBestCombo,
        attempts: finalAttempts,
      });
      playLevelCompleteSound(soundEnabled, res.starsEarned);
      router.push("/hasil");
    },
    [
      isFreePractice,
      level,
      mode,
      recordLevelCompletion,
      router,
      selectedTables,
      soundEnabled,
      worldId,
    ]
  );

  // Timer countdown (not active in Mode Santai)
  useEffect(() => {
    if (mode === "santai" || paused || visualHelpOpen || timeUpBanner) {
      return;
    }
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
  }, [mode, paused, visualHelpOpen, timeUpBanner]);

  useEffect(() => {
    if (mode !== "santai" && remainingSec === 0 && !finishedRef.current && !timeUpBanner) {
      setTimeUpBanner(true);
      setNeoState({
        expression: "senang",
        message: 'Neo: "Waktu selesai! Yuk lihat hasilmu!"',
      });
      timerRef.current = setTimeout(() => {
        finishAndGoToResult(attempts, bestCombo);
      }, 1100);
    }
  }, [mode, remainingSec, timeUpBanner, attempts, bestCombo, finishAndGoToResult]);

  // Escape opens/closes pause
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (visualHelpOpen) {
        setVisualHelpOpen(false);
      } else {
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [visualHelpOpen]);

  const currentQuestion = questions[index];

  const submitAnswer = useCallback(
    (raw: string) => {
      if (
        !currentQuestion ||
        feedback.status !== "idle" ||
        paused ||
        visualHelpOpen ||
        timeUpBanner
      ) {
        return;
      }
      const trimmed = raw.trim();
      if (!trimmed) return;

      const timeMs = Math.max(
        350,
        Date.now() - (questionStartRef.current || Date.now())
      );
      const isCorrect = trimmed === currentQuestion.correctAnswer;

      const attempt: AttemptRecord = {
        id: `att-${Date.now().toString(36)}-${index}`,
        factKey: currentQuestion.factKey,
        prompt: currentQuestion.prompt,
        userAnswer: trimmed,
        correctAnswer: currentQuestion.correctAnswer,
        correct: isCorrect,
        timeMs,
        usedHint: usedHintThisQ,
      };

      const nextAttempts = [...attempts, attempt];
      const nextCombo = isCorrect ? combo + 1 : 0;
      const nextBestCombo = Math.max(bestCombo, nextCombo);
      setAttempts(nextAttempts);
      setCombo(nextCombo);
      setBestCombo(nextBestCombo);

      const nextCorrectStreak = isCorrect ? consecutiveCorrect + 1 : 0;
      const nextWrongStreak = isCorrect ? 0 : consecutiveWrong + 1;
      setConsecutiveCorrect(nextCorrectStreak);
      setConsecutiveWrong(nextWrongStreak);

      const adapt = evaluateKidAdaptive(
        nextCorrectStreak,
        nextWrongStreak,
        adaptiveOffset
      );

      if (worldId !== "pemrograman" && (adapt.steppedUp || adapt.steppedDown)) {
        setAdaptiveOffset(adapt.nextOffset);
        if (adapt.steppedUp) setConsecutiveCorrect(0);
        if (adapt.steppedDown) setConsecutiveWrong(0);

        const nextLevel = Math.max(1, Math.min(10, level + adapt.nextOffset));
        setQuestions((prev) =>
          prev.map((q, qIdx) =>
            qIdx > index ? buildQuestion(worldId, nextLevel, mode, selectedTables) : q
          )
        );
      }

      if (isCorrect) {
        playCorrectSound(soundEnabled);
        triggerHaptic(hapticsEnabled, 12);
        setFeedback({ status: "correct", correctAnswer: currentQuestion.correctAnswer });
        setNeoState({
          expression: nextCombo >= 3 ? "bangga" : "senang",
          message:
            nextCombo >= 3
              ? `Neo: "Keren! ${nextCombo} kali benar beruntun!"`
              : 'Neo: "Hebat! Jawabanmu tepat!"',
        });
      } else {
        playWrongSound(soundEnabled);
        triggerHaptic(hapticsEnabled, [20, 35, 20]);
        setFeedback({ status: "wrong", correctAnswer: currentQuestion.correctAnswer });
        setNeoState({
          expression: "sedih",
          message: adapt.steppedDown
            ? `Neo: "Yuk kita pelan-pelan dulu! Jawabannya ${currentQuestion.correctAnswer}."`
            : `Neo: "Hampir! Jawabannya ${currentQuestion.correctAnswer}."`,
        });
      }

      const waitMs = isCorrect ? 380 : 1250;
      timerRef.current = setTimeout(() => {
        if (index + 1 >= questions.length) {
          finishAndGoToResult(nextAttempts, nextBestCombo);
        } else {
          setIndex((i) => i + 1);
          setNumericInput("");
          setHintShown(false);
          setUsedHintThisQ(false);
          setFeedback({ status: "idle", correctAnswer: "" });
          setNeoState({
            expression: "semangat",
            message: 'Neo: "Lanjut! Kamu pasti bisa!"',
          });
          questionStartRef.current = Date.now();
        }
      }, waitMs);
    },
    [
      adaptiveOffset,
      attempts,
      bestCombo,
      combo,
      consecutiveCorrect,
      consecutiveWrong,
      currentQuestion,
      feedback.status,
      finishAndGoToResult,
      hapticsEnabled,
      index,
      level,
      mode,
      paused,
      questions.length,
      selectedTables,
      soundEnabled,
      timeUpBanner,
      usedHintThisQ,
      visualHelpOpen,
      worldId,
    ]
  );

  // Desktop keyboard input
  useEffect(() => {
    if (
      !currentQuestion ||
      paused ||
      visualHelpOpen ||
      timeUpBanner ||
      feedback.status !== "idle"
    ) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (currentQuestion.inputType === "numeric") {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          setNumericInput((p) => (p.length < 5 ? p + e.key : p));
        } else if (e.key === "-" && currentQuestion.allowNegative) {
          e.preventDefault();
          setNumericInput((p) => (p.startsWith("-") ? p.slice(1) : `-${p}`));
        } else if (e.key === "Backspace") {
          e.preventDefault();
          setNumericInput((p) => p.slice(0, -1));
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (numericInput.length > 0 && numericInput !== "-") {
            submitAnswer(numericInput);
          }
        }
      } else if (currentQuestion.options) {
        const idx = ["1", "2", "3", "4"].indexOf(e.key);
        if (idx !== -1 && currentQuestion.options[idx]) {
          e.preventDefault();
          submitAnswer(currentQuestion.options[idx]);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    currentQuestion,
    feedback.status,
    numericInput,
    paused,
    submitAnswer,
    timeUpBanner,
    visualHelpOpen,
  ]);

  const correctSoFar = useMemo(
    () => attempts.filter((a) => a.correct).length,
    [attempts]
  );

  if (!currentQuestion) return null;

  return (
    <SmartphoneFrame>
      <BackgroundMusic track="game" />
      <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-base)] text-[var(--text-primary)]">
      {/* Top Bar */}
      <header className="w-full max-w-2xl mx-auto px-4 pt-4 pb-2 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              href={`/dunia/${worldId}`}
              aria-label="Keluar ke peta level"
              className="btn-3d w-12 h-12 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-surface)] flex items-center justify-center"
            >
              <X className="w-6 h-6" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setPaused(true)}
              aria-label="Jeda permainan"
              className="btn-3d w-12 h-12 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-surface)] flex items-center justify-center"
            >
              <Pause className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-2">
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

            <div className="px-3 min-h-[44px] rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-surface)] flex items-center gap-1.5 font-display font-bold tabular-nums">
              <Star
                className="w-5 h-5 text-[var(--accent-yellow)] fill-current"
                aria-hidden="true"
              />
              <span>{correctSoFar}</span>
            </div>

            <div className="px-3 min-h-[44px] rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-surface)] flex items-center gap-1 font-display font-bold tabular-nums">
              <Flame
                className="w-5 h-5 text-[var(--accent-orange)] fill-current"
                aria-hidden="true"
              />
              <span>x{combo}</span>
            </div>
          </div>
        </div>

        {mode !== "santai" ? (
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <TimerBar remainingSec={remainingSec} totalSec={totalDurationSec} />
            </div>
            <span className="font-display font-bold text-sm tabular-nums w-10 text-right">
              {remainingSec}d
            </span>
          </div>
        ) : (
          <p className="text-center text-xs font-bold text-[var(--secondary-text)]">
            Mode Santai (tanpa timer) • Soal {index + 1} dari {questions.length}
          </p>
        )}
      </header>

      {/* Main Play Area */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-3 flex flex-col justify-between gap-4">
        {/* Neo Speech Bubble */}
        <div className="flex justify-center">
          <NeoBubble
            compact
            expression={neoState.expression}
            equipped={profile?.equipped}
            message={neoState.message}
          />
        </div>

        {/* Question Card */}
        <div
          key={currentQuestion.id}
          className={`animate-neo-pop rounded-[26px] border-3 px-5 py-7 sm:py-9 text-center transition-colors ${
            feedback.status === "correct"
              ? "border-[var(--success)] bg-[var(--success-soft)]"
              : feedback.status === "wrong"
                ? "border-[var(--try-again)] bg-[var(--try-again-soft)] animate-neo-wiggle"
                : "border-[var(--border)] bg-[var(--bg-surface)]"
          }`}
        >
          {currentQuestion.storyText && (
            <p className="mb-4 text-base sm:text-lg font-bold text-[var(--text-primary)] max-w-md mx-auto">
              {currentQuestion.storyText}
            </p>
          )}

          <div
            className={
              worldId === "pemrograman"
                ? "font-mono font-bold text-left text-base sm:text-lg leading-relaxed whitespace-pre-line rounded-2xl bg-[var(--bg-elevated)] px-4 py-3 max-w-md mx-auto"
                : "font-display font-bold tabular-nums text-5xl sm:text-7xl tracking-tight"
            }
          >
            {currentQuestion.prompt}
          </div>

          <div className="mt-3 min-h-[28px]" aria-live="polite">
            {feedback.status === "correct" && (
              <span className="inline-flex items-center gap-1.5 font-display font-bold text-base text-[var(--success-text)]">
                <Check className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
                Benar!
              </span>
            )}
            {feedback.status === "wrong" && (
              <span className="inline-flex items-center gap-1.5 font-display font-bold text-base text-[var(--try-again-text)]">
                <X className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
                Hampir! Jawabannya {feedback.correctAnswer}
              </span>
            )}
          </div>

          {/* Petunjuk & Kenapa buttons */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setHintShown(true);
                setUsedHintThisQ(true);
              }}
              className="px-4 min-h-[44px] rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:border-[var(--primary)]"
            >
              <Lightbulb className="w-4 h-4 text-[var(--accent-orange)]" aria-hidden="true" />
              Petunjuk
            </button>

            {(mode === "santai" || feedback.status === "wrong") && (
              <button
                type="button"
                onClick={() => setVisualHelpOpen(true)}
                className="px-4 min-h-[44px] rounded-full border-2 border-[var(--primary)] bg-[var(--bg-surface)] text-xs sm:text-sm font-bold text-[var(--primary)] inline-flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
                Kenapa?
              </button>
            )}
          </div>

          {hintShown && (
            <p className="mt-3 text-sm font-semibold text-[var(--text-secondary)] bg-[var(--bg-elevated)] rounded-2xl px-4 py-2.5 max-w-md mx-auto">
              {currentQuestion.hint}
            </p>
          )}
        </div>

        {/* Input Section */}
        {currentQuestion.inputType === "choice" ? (
          <div
            className="grid grid-cols-2 gap-3 max-w-md mx-auto w-full pb-2"
            role="group"
            aria-label="Pilihan jawaban"
          >
            {currentQuestion.options?.map((opt, idx) => (
              <button
                key={`${opt}-${idx}`}
                type="button"
                disabled={feedback.status !== "idle"}
                onClick={() => submitAnswer(opt)}
                className={`btn-3d min-h-[68px] rounded-[22px] border-2 font-display text-2xl sm:text-3xl font-bold tabular-nums flex items-center justify-center gap-2 disabled:opacity-70 ${
                  CHOICE_COLORS[idx % CHOICE_COLORS.length]
                }`}
              >
                <span>{opt}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3 pb-2">
            <div className="max-w-xs mx-auto flex items-center gap-2">
              {currentQuestion.allowNegative && (
                <button
                  type="button"
                  disabled={feedback.status !== "idle"}
                  onClick={() =>
                    setNumericInput((p) =>
                      p.startsWith("-") ? p.slice(1) : `-${p}`
                    )
                  }
                  aria-label="Tanda negatif atau positif"
                  className="btn-3d min-h-[58px] px-3.5 rounded-[18px] border-2 border-[var(--border)] bg-[var(--bg-elevated)] font-display font-bold text-xl"
                >
                  +/−
                </button>
              )}

              <div
                aria-label="Kotak jawaban"
                className="flex-1 min-h-[58px] rounded-[20px] border-2 border-[var(--border)] bg-[var(--bg-surface)] px-4 flex items-center justify-center font-display text-3xl font-bold tabular-nums"
              >
                {numericInput || (
                  <span className="text-[var(--text-secondary)]/40 text-lg">
                    Jawabanmu
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={!numericInput || numericInput === "-" || feedback.status !== "idle"}
                onClick={() => submitAnswer(numericInput)}
                className={`btn-3d btn-3d-primary min-h-[58px] px-5 rounded-[20px] font-display font-bold text-base disabled:opacity-45 ${
                  isCalculatorMode || showKeypadOnDesktop
                    ? "hidden"
                    : "hidden md:inline-flex items-center"
                }`}
              >
                Kirim
              </button>
            </div>

            <div
              className={
                isCalculatorMode || showKeypadOnDesktop ? "block" : "md:hidden"
              }
            >
              <NumericKeypad
                onDigit={(d) =>
                  feedback.status === "idle" &&
                  setNumericInput((p) => (p.length < 5 ? p + d : p))
                }
                onBackspace={() =>
                  feedback.status === "idle" &&
                  setNumericInput((p) => p.slice(0, -1))
                }
                onSubmit={() => submitAnswer(numericInput)}
                disabled={feedback.status !== "idle"}
                canSubmit={numericInput.length > 0 && numericInput !== "-"}
              />
            </div>

            <div
              className={`${
                isCalculatorMode ? "hidden" : "hidden md:flex"
              } items-center justify-center gap-4 text-xs text-[var(--text-secondary)] font-semibold`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Keyboard className="w-4 h-4" aria-hidden="true" />
                Ketik angka di keyboard lalu Enter
              </span>
              <button
                type="button"
                onClick={() =>
                  updateSettings({ showKeypadOnDesktop: !showKeypadOnDesktop })
                }
                className="underline hover:text-[var(--text-primary)] min-h-[36px] px-2"
              >
                {showKeypadOnDesktop ? "Sembunyikan keypad" : "Tampilkan keypad"}
              </button>
            </div>
          </div>
        )}

        <footer className="text-center text-xs font-bold text-[var(--text-secondary)] pb-2">
          {world.name} • {isFreePractice ? "Latihan Bebas" : `Level ${level}`} • Soal{" "}
          {index + 1} / {questions.length}
        </footer>
      </main>

      {/* Visual Explanation Modal ("Kenapa?") */}
      {visualHelpOpen && (
        <VisualHelpModal
          question={currentQuestion}
          onClose={() => setVisualHelpOpen(false)}
        />
      )}

      {/* Pause Modal */}
      {paused && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="kid-pause-title"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-6 space-y-4 text-center">
            <h2 id="kid-pause-title" className="font-display text-2xl font-bold">
              Istirahat Sebentar
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Waktu berhenti sementara. Tekan Lanjutkan kalau sudah siap ya!
            </p>
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="btn-3d btn-3d-primary w-full min-h-[56px] rounded-[20px] font-display font-bold text-base inline-flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              Lanjutkan Main
            </button>
            <Link
              href={`/dunia/${worldId}`}
              className="block w-full min-h-[48px] leading-[48px] rounded-[18px] border-2 border-[var(--border)] bg-[var(--bg-elevated)] font-display font-bold text-sm"
            >
              Kembali ke Peta Level
            </Link>
          </div>
        </div>
      )}

      {/* 15-min gentle break reminder */}
      {breakReminderOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="break-title"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-6 space-y-4 text-center">
            <h2 id="break-title" className="font-display text-xl font-bold">
              Istirahat sebentar yuk!
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Kamu sudah bermain 15 menit. Minum air dan istirahatkan mata sebentar supaya tetap segar.
            </p>
            <button
              type="button"
              onClick={() => setBreakReminderOpen(false)}
              className="btn-3d btn-3d-primary w-full min-h-[52px] rounded-[18px] font-display font-bold"
            >
              Oke, Lanjut Main
            </button>
          </div>
        </div>
      )}
      </div>
    </SmartphoneFrame>
  );
}

function PlayGate({
  params,
}: {
  params: Promise<{ dunia: string; level: string }>;
}) {
  const { dunia, level } = use(params);
  const searchParams = useSearchParams();
  const hydrated = useNeoLabStore((s) => s.hydrated);

  const modeRaw = searchParams.get("mode") as ModeId | null;
  const mode: ModeId =
    modeRaw === "kilat" || modeRaw === "pilih" || modeRaw === "hilang" || modeRaw === "santai"
      ? modeRaw
      : "pilih";

  const tabelRaw = searchParams.get("tabel");
  const selectedTables = tabelRaw
    ? tabelRaw
        .split(",")
        .map(Number)
        .filter((n) => n >= 2 && n <= 12)
    : undefined;

  const levelNum = Math.max(1, Math.min(10, Number(level) || 1));

  if (!isClassicWorldId(dunia)) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center p-6">
        <div className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-6 text-center space-y-4 max-w-sm w-full">
          <h1 className="font-display text-xl font-bold">Dunia tidak ditemukan</h1>
          <Link
            href="/"
            className="btn-3d btn-3d-primary inline-flex items-center justify-center w-full min-h-[52px] rounded-[18px] font-display font-bold"
          >
            Kembali ke Peta Dunia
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

  return (
    <ActiveGameRunner
      worldId={dunia}
      level={levelNum}
      mode={mode}
      selectedTables={selectedTables}
    />
  );
}

export default function PlayLevelPage({
  params,
}: {
  params: Promise<{ dunia: string; level: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center text-base font-bold">
          Menyiapkan soal...
        </div>
      }
    >
      <PlayGate params={params} />
    </Suspense>
  );
}
