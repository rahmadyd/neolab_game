"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { NeoMascot } from "./NeoMascot";
import { NumericKeypad } from "./NumericKeypad";
import { VisualHelpModal } from "./VisualHelpModal";
import { Puzzle } from "./Puzzle";
import { defaults } from "@/engine/config";
import type { Question } from "@/engine/generator";
import { useSettings } from "@/lib/settings";
import { playCorrectSound, playWrongSound, triggerHaptic } from "@/lib/sound";
import {
  useSession,
  resetSession,
  prepare,
  startSession,
  submit,
  review,
  elapsed,
  tick,
  pause,
  resume,
  finish,
} from "@/lib/session";

import { paths, useGame, title, Frame, Loading, Fallback } from "./Practice";
function Clock({ id }: { id: string }) {
  const [, redraw] = useState(0);
  const s = useSession();
  useEffect(() => {
    const handle = setInterval(() => {
      if (tick(id)) redraw((v) => v + 1);
    }, 150);
    return () => clearInterval(handle);
  }, [id]);
  return (
    <strong role="timer">
      {Math.max(0, Math.ceil((s.deadline - elapsed(s)) / 1000))} dtk
    </strong>
  );
}
export function Play() {
  const game = useGame(),
    s = useSession(),
    router = useRouter();
  const { id, status } = s;
  const match = game && s.config?.game === game;
  useEffect(() => {
    if (!match) return;
    if (status === "preparing") {
      const handle = requestAnimationFrame(() => prepare(id));
      return () => cancelAnimationFrame(handle);
    }
    if (status === "completed") {
      if (!review(id)) return;
      router.replace(paths(game).result);
      return;
    }
    if (status !== "playing") return;
    function hide() {
      if (document.hidden) pause(id);
    }
    document.addEventListener("visibilitychange", hide);
    const leave = () => pause(id);
    window.addEventListener("pagehide", leave);
    hide();
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", leave);
      pause(id);
    };
  }, [match, id, status, game, router]);
  if (!match || !s.config)
    return <Fallback message="Pilih latihan dulu, yuk!" game={game} />;
  if (status === "error")
    return (
      <Fallback
        message={s.error}
        game={game}
        retry={() => startSession(s.config ?? defaults(game))}
      />
    );
  if (status === "reviewing")
    return <Fallback game={game} message="Latihan sudah selesai." />;
  if (status === "preparing" || status === "completed") return <Loading />;
  const q = s.queue[s.index];
  if (!q) return <Fallback game={game} />;
  const prev = s.attempts.at(-1);
  return (
    <Frame playing>
      <section className="stack panel">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <Link
            href={paths(game).setup}
            className="chip"
            onClick={resetSession}
          >
            Keluar
          </Link>
          <strong>
            {q.lane !== undefined
              ? "Kolom " + (q.lane + 1)
              : "Soal " +
                (s.attempts.length + 1) +
                (s.config.count || s.retry ? " / " + s.queue.length : "")}
          </strong>
          {!!s.deadline && status === "playing" && <Clock id={id} />}
          {status === "playing" && (
            <button className="chip" onClick={() => pause(id)}>
              Jeda
            </button>
          )}
        </div>
        <div
          className="flex gap-3 items-center justify-center"
          aria-live="polite"
        >
          <NeoMascot
            size={54}
            expression={!prev ? "berpikir" : prev.ok ? "bangga" : "semangat"}
          />
          {!prev
            ? title(game)
            : prev.ok
              ? "Benar! × " + s.combo
              : "Jawaban tadi " + prev.q.answer}
        </div>
        <Answer
          key={id + "-" + s.attempts.length + "-" + s.index}
          q={q}
          id={id}
          paused={status === "paused"}
        />
        {status === "playing" && (
          <button className="chip" onClick={() => finish(id)}>
            Selesai
          </button>
        )}
      </section>
    </Frame>
  );
}
function Answer({
  q,
  id,
  paused,
}: {
  q: Question;
  id: string;
  paused: boolean;
}) {
  const [value, set] = useState(""),
    [help, show] = useState(false);
  const prefs = useSettings((s) => s.settings);
  const mode = useSession((s) => s.config?.mode);
  function send(v: string) {
    const ok = submit(id, q, v);
    if (ok === undefined) return;
    (ok ? playCorrectSound : playWrongSound)(prefs.soundEnabled);
    triggerHaptic(prefs.hapticsEnabled, ok ? 14 : [20, 40, 20]);
  }
  if (paused)
    return help && q.visual ? (
      <VisualHelpModal
        question={q.visual}
        onClose={() => {
          show(false);
          resume(id);
        }}
      />
    ) : (
      <button className="go" onClick={() => resume(id)}>
        Lanjutkan
      </button>
    );
  const free = q.simple !== undefined || q.answer.includes("sisa");
  return (
    <>
      {q.lane === undefined ? (
        <h1 className="text-center whitespace-pre-wrap">{q.prompt}</h1>
      ) : (
        <h1
          aria-label={q.prompt}
          className={
            "flex items-center justify-center gap-1 " +
            (mode === "balik" ? "flex-col" : "flex-col-reverse")
          }
        >
          {q.prompt.split(" ").map((v, i) => (
            <span
              key={i}
              className={
                i === 1 ? "text-xl" : "rounded-xl px-5 bg-[var(--bg-elevated)]"
              }
            >
              {v}
            </span>
          ))}
        </h1>
      )}
      {q.lane !== undefined && (
        <p className="text-center">
          {mode === "balik" ? "↓" : "↑"} Masukkan angka satuan
        </p>
      )}
      {q.logic && <Puzzle current={q.logic} />}
      {q.options ? (
        <div className="grid grid-cols-2 gap-3">
          {q.options.map((x) => (
            <button
              className="chip text-xl"
              key={x}
              onClick={(e) => {
                if (e.detail < 2) send(x);
              }}
            >
              {x}
            </button>
          ))}
        </div>
      ) : (
        <>
          {free && <p>{q.visual?.hint}</p>}
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send(value);
            }}
          >
            <input
              className="flex-1 min-w-0 text-center text-2xl"
              aria-label="Jawaban"
              autoComplete="off"
              autoFocus
              inputMode={free ? "text" : "numeric"}
              maxLength={32}
              value={value}
              onChange={(e) => set(e.target.value)}
              onKeyDown={(e) => {
                if (e.repeat && e.key === "Enter") e.preventDefault();
              }}
            />
            <button className="go" disabled={!value.trim()}>
              Jawab
            </button>
          </form>
          {(free ||
            q.visual?.worldId === "bulat" ||
            q.visual?.worldId === "pengurangan" ||
            q.visual?.worldId === "pemrograman") && (
            <button
              className="chip"
              onClick={() =>
                set(value.startsWith("-") ? value.slice(1) : "-" + value)
              }
            >
              ±
            </button>
          )}
          {!free && (
            <div className={prefs.showKeypadOnDesktop ? "" : "sm:hidden"}>
              <NumericKeypad
                onDigit={(x) =>
                  q.lane !== undefined ? send(x) : set(value + x)
                }
                onBackspace={() => set(value.slice(0, -1))}
                canSubmit={!!value}
                onSubmit={() => send(value)}
              />
            </div>
          )}
        </>
      )}
      {q.visual && (
        <button
          className="chip"
          onClick={() => {
            pause(id);
            show(true);
          }}
        >
          Bantuan visual
        </button>
      )}
      {q.logic && (
        <details>
          <summary>Petunjuk</summary>
          {q.logic.hints.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </details>
      )}
    </>
  );
}
