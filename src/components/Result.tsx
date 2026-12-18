"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Puzzle } from "./Puzzle";
import { useSession, restartSession } from "@/lib/session";

import { paths, title, Frame, Intro, Back, Fallback } from "./Practice";
import { analyzeKraepelinCurve } from "@/engine/kraepelin";
export function Result() {
  const s = useSession(),
    router = useRouter(),
    path = usePathname();
  const c = s.config;
  if (!c || paths(c.game).result !== path || s.status !== "reviewing")
    return <Fallback message="Belum ada hasil latihan." />;
  const urls = paths(c.game),
    total = s.attempts.length,
    wrong = s.attempts.filter((a) => !a.ok),
    correct = total - wrong.length;
  const lanes = Array.from(
    { length: c.columns },
    (_, i) => s.attempts.filter((a) => a.q.lane === i && a.ok).length,
  );
  const analysis = analyzeKraepelinCurve(lanes);
  function again(retry = false) {
    if (restartSession(s.id, retry)) router.replace(urls.play);
  }
  return (
    <Frame>
      <Link href={urls.setup} className="chip">
        ← Kembali
      </Link>
      <Intro>Hasil latihan {title(c.game)}</Intro>
      <section className="stack panel">
        {s.deadline > 0 && s.elapsed >= s.deadline && <h2>Waktu habis</h2>}
        <div className="grid grid-cols-2 gap-2">
          {Object.entries({
            Dijawab: total,
            Benar: correct,
            Salah: wrong.length,
            ...(c.count || s.retry
              ? { "Belum dijawab": s.queue.length - total }
              : {}),
            Akurasi: Math.round((correct * 100) / (total || 1)) + "%",
            "Waktu aktif": (s.elapsed / 1000).toFixed(1) + " dtk",
            "Rata-rata":
              (
                s.attempts.reduce((sum, a) => sum + a.ms, 0) /
                (total || 1) /
                1000
              ).toFixed(1) + " dtk",
            "Beruntun terbaik": s.best,
          }).map(([k, v]) => (
            <div className="rounded-2xl bg-[var(--bg-elevated)] p-3" key={k}>
              {k}
              <h2>{v}</h2>
            </div>
          ))}
        </div>
        {c.game === "kraepelin" && !s.retry && (
          <div>
            <h2>{analysis.stabilityLabel}</h2>Kolom terbaik{" "}
            {analysis.bestLaneNumber} · {analysis.bestLaneCorrect} benar
            {lanes.map((n, i) => (
              <div key={i}>
                {i + 1} <progress max={26} value={n} /> {n}
              </div>
            ))}
          </div>
        )}
        <button className="go" onClick={() => again()}>
          Main Lagi
        </button>
        {!!wrong.length && (
          <button className="chip" onClick={() => again(true)}>
            Latih Jawaban Salah
          </button>
        )}
        <Link className="chip" href={urls.setup}>
          Ubah Pengaturan
        </Link>
        <Back />
        {wrong.map(({ q, value }, i) => (
          <article className="panel whitespace-pre-wrap" key={i}>
            <strong>{q.prompt}</strong>
            {q.logic && <Puzzle current={q.logic} />}
            <p>
              Jawabanmu {value} · Benar {q.answer}
            </p>
            {q.detail}
          </article>
        ))}
      </section>
    </Frame>
  );
}
