import { Scale } from "lucide-react";
import { FruitIcon } from "./FruitIcon";
import type { LogikaQuestion } from "@/types/neolab";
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
          )),
        )}
      </div>
      <p className="text-xs font-semibold text-[var(--text-secondary)]">
        Tiap kotak menunjukkan tumpukan kubus dari tampak atas.
      </p>
    </div>
  );
}

export function Puzzle({ current }: { current: LogikaQuestion }) {
  return (
    <>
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
            ),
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
                {isTarget ? "?" : (val ?? "")}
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
      {current.cubeHeights && <CubeStackVisual heights={current.cubeHeights} />}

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
    </>
  );
}
