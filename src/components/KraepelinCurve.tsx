import { useState } from "react";
import { analyzeKraepelinCurve } from "@/engine/kraepelin";

type Attempt = { q: { lane?: number }; ok: boolean };
export function KraepelinCurve({
  attempts,
  columns,
  seconds,
}: {
  attempts: Attempt[];
  columns: number;
  seconds: number;
}) {
  const [selected, select] = useState(0);
  if (!attempts.length)
    return <p>Jawab setidaknya satu soal untuk melihat grafik kerja.</p>;
  const lanes = Array.from({ length: columns }, () => ({
    total: 0,
    correct: 0,
  }));
  for (const { q, ok } of attempts) {
    if (q.lane === undefined) continue;
    const lane = lanes[q.lane];
    lane.total++;
    if (ok) lane.correct++;
  }
  const analysis = analyzeKraepelinCurve(lanes.map((l) => l.correct));
  const avg = attempts.length / columns;
  const step = Math.max(
    1,
    Math.ceil(Math.max(...lanes.map((l) => l.total)) / 4),
  );
  const y = (n: number) => 172 - (38 * n) / step;
  const x = (i: number) => (100 * (i + 0.5)) / columns + "%";
  const current = lanes[selected];
  return (
    <figure className="space-y-3 min-w-0">
      <figcaption>
        <h2>Grafik kerja Kraepelin</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Jumlah jawaban per kolom · maks. {seconds} detik per kolom
        </p>
      </figcaption>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <span className="text-[var(--primary)]">● Dijawab</span>
        <span className="text-[var(--success-text)]">◆ Benar</span>
        <span>
          ┄ Rata-rata{" "}
          {avg.toLocaleString("id-ID", { maximumFractionDigits: 1 })}
        </span>
      </div>
      <div className="flex rounded-2xl bg-[var(--bg-elevated)] p-2">
        <div aria-hidden className="relative w-7 shrink-0 text-xs tabular-nums">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="absolute right-2 -translate-y-1/2"
              style={{ top: y(step * i) }}
            >
              {step * i}
            </span>
          ))}
        </div>
        <div className="overflow-x-auto flex-1">
          <div className="relative" style={{ minWidth: columns * 46 }}>
            <svg aria-hidden width="100%" height="184">
              {[0, 1, 2, 3, 4].map((i) => (
                <line
                  key={i}
                  x2="100%"
                  y1={y(i * step)}
                  y2={y(i * step)}
                  stroke="currentColor"
                  opacity=".15"
                />
              ))}
              <line
                x1={x(selected)}
                x2={x(selected)}
                y1="8"
                y2="182"
                stroke="var(--primary)"
                opacity=".45"
              />
              <line
                x2="100%"
                y1={y(avg)}
                y2={y(avg)}
                stroke="currentColor"
                strokeDasharray="5 5"
                opacity=".65"
              />
              {(["total", "correct"] as const).map((key) => (
                <g
                  key={key}
                  color={
                    key === "total" ? "var(--primary)" : "var(--success-text)"
                  }
                >
                  {lanes.map((lane, i) => (
                    <g key={i}>
                      {i > 0 && (
                        <line
                          x1={x(i - 1)}
                          x2={x(i)}
                          y1={y(lanes[i - 1][key])}
                          y2={y(lane[key])}
                          stroke="currentColor"
                          strokeWidth={key === "total" ? 4 : 2}
                        />
                      )}
                      {key === "total" ? (
                        <circle
                          cx={x(i)}
                          cy={y(lane.total)}
                          r="7"
                          fill="currentColor"
                        />
                      ) : (
                        <svg
                          x={x(i)}
                          y={y(lane.correct)}
                          overflow="visible"
                          width="1"
                          height="1"
                        >
                          <path
                            d="M0 -5 L5 0 0 5 -5 0Z"
                            fill="currentColor"
                            stroke="var(--bg-surface)"
                          />
                        </svg>
                      )}
                    </g>
                  ))}
                </g>
              ))}
            </svg>
            <div className="absolute inset-0 flex">
              {lanes.map((lane, i) => (
                <button
                  key={i}
                  className="flex-1 flex items-end justify-center cursor-pointer pb-1 focus-visible:outline-offset-[-3px]"
                  aria-label={
                    "Kolom " +
                    (i + 1) +
                    ", " +
                    lane.correct +
                    " benar, " +
                    (lane.total - lane.correct) +
                    " salah"
                  }
                  aria-pressed={selected === i}
                  onClick={() => select(i)}
                >
                  <span
                    className={
                      selected === i
                        ? "bg-[var(--primary)] text-white rounded-full px-2"
                        : "px-2"
                    }
                  >
                    {i + 1}
                  </span>
                </button>
              ))}
            </div>
            <div className="h-9" />
          </div>
        </div>
      </div>
      <p className="text-sm text-center">
        Ketuk kolom untuk melihat rinciannya.
      </p>
      <div
        aria-live="polite"
        className="rounded-xl border-2 border-[var(--border)] p-3"
      >
        <strong>
          Kolom {selected + 1} · {current.total} dijawab
        </strong>
        <p>
          {current.correct} benar · {current.total - current.correct} salah ·{" "}
          {current.total
            ? Math.round((current.correct * 100) / current.total) + "% akurat"
            : "Belum ada jawaban"}
        </p>
      </div>
      {columns > 1 && (
        <p>
          {analysis.stabilityLabel}
          {analysis.bestLaneCorrect > 0 &&
            " · Kolom terbaik " +
              analysis.bestLaneNumber +
              " (" +
              analysis.bestLaneCorrect +
              " benar)"}
        </p>
      )}
    </figure>
  );
}
