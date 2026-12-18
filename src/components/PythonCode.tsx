import { useState } from "react";
import type { Program } from "@/engine/program";
export function PythonCode({
  program,
  difficulty,
  guide = false,
}: {
  program: Program;
  difficulty?: string;
  guide?: boolean;
}) {
  const [step, setStep] = useState(0);
  return (
    <div className="min-w-0">
      <div className="rounded-2xl bg-[#211e42] text-white overflow-hidden">
        <div className="bg-[#353064] px-3 py-2 text-sm">
          Python · {program.topic} {difficulty && "· " + difficulty}
        </div>
        <pre
          className="p-3 overflow-x-auto text-sm sm:text-base leading-relaxed"
          tabIndex={0}
          aria-label="Kode Python"
        >
          <code>
            {program.code.split("\n").map((line, i) => (
              <span className="block" key={i}>
                <span aria-hidden className="inline-block w-6 text-[#aca8d5]">
                  {i + 1}
                </span>
                {line
                  .split(
                    /(#.*|".*?"|\b(?:if|elif|else|while|for|and|or|not|def|return|in|print|range|___|\d+)\b)/g,
                  )
                  .map((part, j) =>
                    j % 2 ? (
                      <span
                        key={j}
                        className={
                          part === "___"
                            ? "bg-yellow-300 text-black"
                            : part.startsWith("#")
                              ? "text-[#b6bbce]"
                              : /^\d/.test(part)
                                ? "text-[#ffda87]"
                                : /^(print|range|")/.test(part)
                                  ? "text-[#72ece0]"
                                  : "text-[#e1aaff]"
                        }
                      >
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
              </span>
            ))}
          </code>
        </pre>
      </div>
      {guide && (
        <div className="mt-2">
          {step > 0 && (
            <p
              aria-live="polite"
              className="mb-2 rounded-xl bg-[var(--bg-elevated)] p-3"
            >
              {step}/{program.steps.length} · {program.steps[step - 1]}
            </p>
          )}
          <div className="flex gap-2">
            {step > 0 && (
              <button className="chip" onClick={() => setStep(step - 1)}>
                Kembali
              </button>
            )}
            {step < program.steps.length && (
              <button className="chip flex-1" onClick={() => setStep(step + 1)}>
                {step ? "Langkah berikutnya" : "Telusuri kode"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
