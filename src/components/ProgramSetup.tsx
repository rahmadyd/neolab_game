"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Box,
  Calculator,
  GitBranch,
  Repeat,
  ToggleLeft,
  List,
  Braces,
  Quote,
  Bug,
  Shuffle,
  Zap,
  ListChecks,
  Code,
  Coffee,
  ChevronRight,
} from "lucide-react";
import { topics, defaults, type Topic } from "@/engine/config";
import { configure, startSession } from "@/lib/session";
import { Frame, Intro, paths } from "./Practice";

const lessons = [
  [Box, "Simpan dan tukar nilai"],
  [Calculator, "Hitung dan cari sisa bagi"],
  [GitBranch, "Pilih jalur if dan else"],
  [Repeat, "Ikuti for dan while"],
  [ToggleLeft, "Gabungkan kondisi"],
  [List, "Cari nilai dalam list"],
  [Braces, "Ikuti parameter dan return"],
  [Quote, "Olah teks dan huruf"],
  [Bug, "Koreksi keluaran yang salah"],
  [Shuffle, "Acak semua materi"],
] as const;
const modes = [
  [Zap, "Kilat 60 Detik", "Jawab sebanyak mungkin.", "Isian"],
  [ListChecks, "Pilih Jawaban", "Pilih satu dari empat keluaran.", "Pilihan"],
  [Code, "Lengkapi Kode", "Isi bagian kode yang kosong.", "Hilang"],
  [Coffee, "Mode Santai", "Telusuri kode selangkah demi selangkah.", "Isian"],
] as const;
export function ProgramSetup() {
  const router = useRouter();
  const [topic, setTopic] = useState<Topic>();
  const [mode, setMode] = useState<number>();
  useEffect(configure, []);
  const heading = !topic
    ? "Pilih materi"
    : mode === undefined
      ? "Pilih mode"
      : "Pilih kesulitan";
  return (
    <Frame>
      <div className="flex justify-between items-center gap-2">
        {topic ? (
          <button
            className="chip"
            onClick={() =>
              mode === undefined ? setTopic(undefined) : setMode(undefined)
            }
          >
            ← Kembali
          </button>
        ) : (
          <Link className="chip" href="/">
            ← Kembali
          </Link>
        )}
        <span className="text-sm text-right">
          {topic ?? "Pemrograman"}
          {mode !== undefined && " · " + modes[mode][1]}
        </span>
      </div>
      <Intro>{heading}</Intro>
      {!topic ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {topics.map((name, i) => {
            const [Icon, desc] = lessons[i];
            return (
              <button
                key={name}
                className="panel flex flex-col gap-1 text-left hover:border-[var(--primary)]"
                onClick={() => setTopic(name)}
              >
                <Icon className="text-[var(--secondary-text)] mb-1" />
                <strong className="font-display text-lg">{name}</strong>
                <span className="text-sm text-[var(--text-secondary)]">
                  {desc}
                </span>
              </button>
            );
          })}
        </div>
      ) : mode === undefined ? (
        <div className="stack">
          {modes.map(([Icon, name, desc], i) => (
            <button
              key={name}
              className="panel flex gap-3 items-center text-left hover:border-[var(--primary)]"
              onClick={() => setMode(i)}
            >
              <Icon className="text-[var(--primary)]" />
              <span className="flex-1">
                <strong className="block font-display text-xl">{name}</strong>
                {desc}
              </span>
              <ChevronRight />
            </button>
          ))}
        </div>
      ) : (
        <div className="stack">
          <p className="text-center">
            {mode === 0
              ? "60 detik · Soal tanpa batas"
              : "10 soal acak · Tanpa timer"}
          </p>
          {(["Easy", "Medium"] as const).map((difficulty, i) => (
            <button
              key={difficulty}
              className="panel text-left flex gap-3 items-center hover:border-[var(--primary)]"
              onClick={() => {
                const config = {
                  ...defaults("pemrograman"),
                  topic,
                  difficulty,
                  format: modes[mode][3],
                  seconds: mode === 0 ? 60 : 0,
                  count: mode === 0 ? 0 : 10,
                };
                if (startSession(config))
                  router.push(paths("pemrograman").play);
              }}
            >
              <span
                className={
                  "size-4 rounded-full " +
                  (i ? "bg-[var(--accent-orange)]" : "bg-[var(--success)]")
                }
              />
              <span className="flex-1">
                <strong className="block font-display text-xl">
                  {difficulty}
                </strong>
                {i ? "Gabungkan beberapa langkah." : "Mulai dari konsep dasar."}
              </span>
              <ChevronRight />
            </button>
          ))}
        </div>
      )}
    </Frame>
  );
}
