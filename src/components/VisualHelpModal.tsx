"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import type { GeneratedQuestion } from "@/types/neolab";

interface VisualHelpModalProps {
  question: GeneratedQuestion;
  onClose: () => void;
}

export function VisualHelpModal({ question, onClose }: VisualHelpModalProps) {
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [onClose]);

  const { kind, a, b, summary } = question.visualExplanation;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="kenapa-title"
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-[26px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="kenapa-title" className="font-display text-xl font-bold">
            Kenapa begitu?
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup penjelasan"
            className="w-11 h-11 rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-base font-bold text-[var(--primary)]">{summary}</p>

        {kind === "multiplication_grid" && a <= 12 && b <= 12 ? (
          <div className="rounded-2xl bg-[var(--bg-elevated)] p-4 space-y-2 overflow-x-auto">
            <p className="text-xs font-bold text-[var(--text-secondary)]">
              Lihat {a} baris berisi {b} titik:
            </p>
            <div className="space-y-1.5 inline-block">
              {Array.from({ length: a }).map((_, rowIdx) => (
                <div key={rowIdx} className="flex items-center gap-1.5">
                  {Array.from({ length: b }).map((_, colIdx) => (
                    <span
                      key={colIdx}
                      className="w-4 h-4 rounded-full bg-[var(--accent-orange)] border border-[#2D3436]/30 inline-block"
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : kind === "addition_blocks" && a + b <= 30 ? (
          <div className="rounded-2xl bg-[var(--bg-elevated)] p-4 space-y-3">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[var(--text-secondary)]">
                Kelompok pertama ({a}):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: a }).map((_, i) => (
                  <span
                    key={i}
                    className="w-4 h-4 rounded-md bg-[var(--success)] border border-[#2D3436]/30"
                  />
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-[var(--text-secondary)]">
                Ditambah ({b}):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: b }).map((_, i) => (
                  <span
                    key={i}
                    className="w-4 h-4 rounded-md bg-[var(--secondary)] border border-[#2D3436]/30"
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-[var(--bg-elevated)] p-4 text-sm font-semibold">
            {question.hint}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="btn-3d btn-3d-primary w-full min-h-[52px] rounded-[18px] font-display font-bold text-base"
        >
          Oke, Mengerti!
        </button>
      </div>
    </div>
  );
}
