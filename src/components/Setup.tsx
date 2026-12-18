"use client";

import Link from "next/link";
import {
  Zap,
  ListChecks,
  HelpCircle,
  Coffee,
  Shuffle,
  ChevronRight,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { isClassicWorldId } from "@/worlds/catalog";
import {
  defaults,
  validate,
  topics,
  type Game,
  type Config,
} from "@/engine/config";
import { useSession, configure, startSession } from "@/lib/session";

import { paths, useGame, title, Frame, Intro, Fallback } from "./Practice";
export function Setup() {
  const game = useGame();
  return game ? <Form key={game} game={game} /> : <Fallback />;
}
function Form({ game: g }: { game: Game }) {
  const router = useRouter();
  const prior = useSession((s) => s.config);
  const [c, set] = useState(() => (prior?.game === g ? prior : defaults(g)));
  const [custom, setCustom] = useState("");
  const [timer, setTimer] = useState(
    [0, 30, 60, 180, 300].includes(c.seconds) ? String(c.seconds) : "-1",
  );
  useEffect(configure, []);
  const patch = (v: Partial<Config>) => set({ ...c, ...v });
  const num = (
    k: "min" | "max" | "low" | "high" | "seconds" | "columns" | "n",
    label: string,
  ) => (
    <label>
      {label}
      <input
        type="number"
        value={Number.isNaN(c[k]) ? "" : c[k]}
        onChange={(e) => patch({ [k]: e.target.valueAsNumber })}
      />
    </label>
  );
  function choice<K extends keyof Config>(
    key: K,
    label: string,
    values: Config[K][],
    names?: string[],
  ) {
    return (
      <label>
        {label}
        <select
          value={String(c[key])}
          onChange={(e) => patch({ [key]: values[e.target.selectedIndex] })}
        >
          {values.map((x, i) => (
            <option key={String(x)} value={String(x)}>
              {names?.[i] ?? String(x)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const table = g === "perkalian" || g === "pembagian",
    classic = isClassicWorldId(g),
    kra = g === "kraepelin";
  const all = Array.from({ length: 20 }, (_, i) => i + 1);
  const error =
    validate(c) ||
    (timer === "-1" && !c.seconds ? "Masukkan waktu minimal 1 detik." : "");
  const range =
    g === "perkalian"
      ? "Pengali"
      : g === "pembagian"
        ? "Hasil bagi"
        : g === "pecahan"
          ? "Penyebut"
          : g === "pangkat"
            ? "Basis"
            : "Angka";
  const [selected, select] = useState("");
  const [first, setFirst] = useState("1"),
    [second, setSecond] = useState("1");
  const modes = [
    {
      name: "Kilat 60 Detik",
      icon: Zap,
      desc: "Jawab sebanyak mungkin dalam satu menit.",
      format: "Isian",
    },
    {
      name: "Pilih Jawaban",
      icon: ListChecks,
      desc: "Ketuk satu dari empat jawaban.",
      format: "Pilihan",
    },
    {
      name: "Isi yang Hilang",
      icon: HelpCircle,
      desc: "Temukan angka di balik tanda tanya.",
      format: "Hilang",
    },
    {
      name: "Mode Santai",
      icon: Coffee,
      desc: "Latihan tanpa batas waktu.",
      format: "Isian",
    },
  ] as const;
  function play(config: Config) {
    if (!validate(config) && startSession(config)) router.push(paths(g).play);
  }
  const picking = (classic || kra) && !selected;
  const quick = !classic
    ? c
    : {
        ...defaults(g),
        format: c.format,
        count: c.count,
        seconds: c.seconds,
        mode: c.mode,
        random: true,
        ...(table ? { tables: all, min: 0 } : {}),
        ...(["penjumlahan", "pengurangan"].includes(g)
          ? { min: 0, max: 99 }
          : {}),
        ...(g === "perkalian" ? { wide: true } : {}),
      };
  const pairOp = (
    {
      perkalian: "×",
      pengurangan: "−",
      penjumlahan: "+",
      pembagian: "÷",
      bulat: "+",
      pangkat: "^",
    } as Record<string, string>
  )[g];
  const a = Number(first),
    b = Number(second);
  const pair = { ...quick, firstPair: [a, b] as [number, number] };
  const pairError = !first || !second ? "Isi kedua angka." : validate(pair);
  return (
    <Frame>
      <div className="stack">
        {picking || (!classic && !kra) ? (
          <Link
            className="chip self-start"
            href={classic || kra ? "/" : "/logika"}
          >
            ← Kembali
          </Link>
        ) : (
          <button className="chip self-start" onClick={() => select("")}>
            ← Kembali
          </button>
        )}
        <Intro>{title(g)}</Intro>
        {picking ? (
          <section className="stack w-full">
            <h2>Pilih mode</h2>
            {kra
              ? (
                  [
                    ["tangga", "Tangga", "Hitung dari bawah ke atas."],
                    [
                      "genap",
                      "Genap",
                      "Hanya angka genap, dari bawah ke atas.",
                    ],
                    ["balik", "Balik", "Hitung dari atas ke bawah."],
                  ] as const
                ).map(([mode, name, desc]) => (
                  <button
                    className="panel flex items-center justify-between text-left"
                    key={mode}
                    onClick={() => {
                      set({ ...defaults(g), mode });
                      select(name);
                    }}
                  >
                    <span>
                      <strong className="block text-xl">{name}</strong>
                      {desc}
                    </span>
                    <ChevronRight />
                  </button>
                ))
              : modes.map(({ name, icon: Icon, desc, format }, i) => {
                  if (
                    (format === "Hilang" &&
                      ![
                        "perkalian",
                        "pembagian",
                        "penjumlahan",
                        "pengurangan",
                        "bulat",
                      ].includes(g)) ||
                    (format === "Pilihan" && g === "pecahan")
                  )
                    return null;
                  return (
                    <button
                      key={name}
                      className="panel flex gap-3 items-center text-left hover:border-[var(--primary)]"
                      onClick={() => {
                        const base = defaults(g);
                        set({
                          ...base,
                          format,
                          seconds: i === 0 ? 60 : 0,
                          count: i === 0 ? 0 : 10,
                        });
                        setTimer(i === 0 ? "60" : "0");
                        select(name);
                      }}
                    >
                      <span className="rounded-2xl p-3 bg-[var(--bg-elevated)] text-[var(--primary)]">
                        <Icon />
                      </span>
                      <span className="flex-1">
                        <strong className="block text-xl font-display">
                          {name}
                        </strong>
                        <span className="text-sm">{desc}</span>
                      </span>
                      <ChevronRight />
                    </button>
                  );
                })}
          </section>
        ) : (
          <section className="panel stack w-full">
            {selected && <h2>{selected}</h2>}
            {kra && (
              <p>
                Ketuk satu angka satuan untuk langsung menjawab. {c.columns}{" "}
                kolom · {c.seconds} detik per kolom.
              </p>
            )}
            <button
              className="go"
              disabled={!!validate(quick)}
              onClick={() => play(quick)}
            >
              <Shuffle size={20} />
              {classic ? "Main Acak" : "Mulai Latihan"}
            </button>
            {classic && (
              <p className="text-center text-sm">
                {c.count ? c.count + " soal" : "Tanpa batas soal"} ·{" "}
                {c.seconds ? c.seconds + " detik" : "Tanpa waktu"}
              </p>
            )}
            {g === "perkalian" && (
              <details>
                <summary>Tabel berurutan · × 1 sampai × 10</summary>
                <div className="grid grid-cols-5 gap-2 mt-2">
                  {all.map((t) => (
                    <button
                      key={t}
                      className="chip"
                      aria-label={"Tabel " + t}
                      onClick={() =>
                        play({
                          ...defaults(g),
                          tables: [t],
                          format: c.format,
                          count: c.count,
                          seconds: c.seconds,
                        })
                      }
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </details>
            )}
            {pairOp && (
              <details>
                <summary>Mulai dari angka sendiri</summary>
                <div className="flex gap-2 items-center justify-center mb-3">
                  <input
                    aria-label="Angka pertama"
                    type="number"
                    value={first}
                    onChange={(e) => setFirst(e.target.value)}
                  />
                  {pairOp}
                  <input
                    type="number"
                    aria-label="Angka kedua"
                    value={second}
                    onChange={(e) => setSecond(e.target.value)}
                  />
                </div>
                {pairError ? (
                  <p role="alert">{pairError}</p>
                ) : (
                  <>
                    <p className="mb-3 text-sm">
                      Setelah soal pertama, soal berikutnya diacak.
                    </p>
                    <button className="go w-full" onClick={() => play(pair)}>
                      Mulai dari {a} {pairOp} {b}
                    </button>
                  </>
                )}
              </details>
            )}
            <details>
              <summary>Pengaturan lanjutan</summary>
              <div className="stack mt-3">
                {table && (
                  <>
                    <h2>
                      {g === "perkalian"
                        ? "Pilih tabel perkalian"
                        : "Pilih pembagi"}
                    </h2>
                    <div className="grid grid-cols-5 gap-2">
                      {[...new Set([...all, ...c.tables])].map((t) => (
                        <button
                          className="chip"
                          key={t}
                          aria-pressed={c.tables.includes(t)}
                          onClick={() =>
                            patch({
                              tables: c.tables.includes(t)
                                ? c.tables.filter((x) => x !== t)
                                : [...c.tables, t],
                            })
                          }
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {["Semua", "Kosongkan", "Pilih acak"].map((label, i) => (
                        <button
                          className="chip"
                          key={label}
                          onClick={() =>
                            patch({
                              tables:
                                i === 0
                                  ? all
                                  : i === 1
                                    ? []
                                    : [1 + Math.floor(Math.random() * 20)],
                            })
                          }
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {choice(
                      "random",
                      "Urutan",
                      [false, true],
                      ["Berurutan", "Acak"],
                    )}
                  </>
                )}
                {kra ? (
                  <>
                    <p>
                      {c.mode === "balik"
                        ? "Dari atas ke bawah"
                        : "Dari bawah ke atas"}
                      {c.mode === "genap" ? ", hanya angka genap" : ""}.
                      Masukkan angka satuan hasil tiap pasangan. Untuk
                      pengurangan gunakan selisih positif.
                    </p>
                    {num("columns", "Jumlah kolom (1–30)")}
                    {num("seconds", "Detik per kolom (1–3600)")}
                  </>
                ) : (
                  choice(
                    "count",
                    "Jumlah soal",
                    [10, 20, 30, 50, 100, 0],
                    ["10", "20", "30", "50", "100", "Tanpa batas"],
                  )
                )}
                {g === "pemrograman" &&
                  choice(
                    "topic",
                    "Topik",
                    topics.map((_, i) => i + 1),
                    topics,
                  )}
                {g === "persen" &&
                  choice("op", "Jenis", [
                    "Dasar",
                    "Diskon",
                    "Kenaikan",
                    "Penurunan",
                  ])}
                {(g === "bulat" || g === "pecahan") &&
                  choice("op", "Operasi", ["+", "-", "×", "÷"])}

                {table && (
                  <div className="flex flex-wrap gap-2">
                    <label>
                      Tabel lain
                      <input
                        type="number"
                        value={custom}
                        onChange={(e) => setCustom(e.target.value)}
                      />
                    </label>
                    <button
                      className="chip"
                      disabled={
                        !Number.isInteger(+custom) ||
                        +custom < 1 ||
                        +custom > 1000
                      }
                      onClick={() => {
                        patch({ tables: [...new Set([...c.tables, +custom])] });
                        setCustom("");
                      }}
                    >
                      Tambah
                    </button>
                  </div>
                )}
                {classic && !["persen", "pemrograman"].includes(g) && (
                  <>
                    {num("min", range + " minimum")}
                    {num("max", range + " maksimum")}
                  </>
                )}
                {g === "pangkat" && (
                  <>
                    {num("low", "Pangkat minimum")}
                    {num("high", "Pangkat maksimum")}
                  </>
                )}
                {g === "penjumlahan" && num("n", "Banyak angka (2–4)")}
                {(g === "penjumlahan" || g === "pengurangan") &&
                  choice(
                    "carry",
                    g === "penjumlahan" ? "Menyimpan" : "Meminjam",
                    ["Bebas", "Ya", "Tidak"],
                  )}
                {g === "pengurangan" &&
                  choice(
                    "negative",
                    "Hasil negatif",
                    [false, true],
                    ["Tidak", "Boleh"],
                  )}
                {g === "pecahan" &&
                  choice(
                    "simple",
                    "Wajib sederhana",
                    [false, true],
                    ["Tidak", "Ya"],
                  )}
                {g === "pembagian" &&
                  choice(
                    "remainder",
                    "Pembagian",
                    [false, true],
                    ["Tepat", "Bersisa"],
                  )}
                {classic &&
                  g !== "pecahan" &&
                  !(g === "pembagian" && c.remainder) &&
                  choice(
                    "format",
                    "Bentuk soal",
                    ["pangkat", "persen", "pemrograman"].includes(g)
                      ? ["Isian", "Pilihan"]
                      : ["Isian", "Pilihan", "Hilang", "Campuran"],
                  )}
                {!classic &&
                  kra &&
                  choice(
                    "complexity",
                    "Operasi",
                    [2, 5, 7, 8, 9, 10],
                    [
                      "Tambah 0–5",
                      "Tambah 0–9",
                      "Selisih",
                      "Tambah dan kurang",
                      "Kali",
                      "Campuran",
                    ],
                  )}
                {!classic &&
                  !kra &&
                  !["target-24", "teka-teki-cerita"].includes(g) &&
                  choice(
                    "complexity",
                    "Kerumitan",
                    [2, 5, 8],
                    ["Ringan", "Sedang", "Sulit"],
                  )}
                {!kra && (
                  <>
                    <label>
                      Waktu
                      <select
                        value={timer}
                        onChange={(e) => {
                          setTimer(e.target.value);
                          patch({
                            seconds: +e.target.value < 0 ? 90 : +e.target.value,
                          });
                        }}
                      >
                        {[
                          "Tanpa waktu",
                          "30 detik",
                          "1 menit",
                          "3 menit",
                          "5 menit",
                          "Kustom",
                        ].map((x, i) => (
                          <option key={x} value={[0, 30, 60, 180, 300, -1][i]}>
                            {x}
                          </option>
                        ))}
                      </select>
                    </label>
                    {timer === "-1" && num("seconds", "Detik (1–3600)")}
                  </>
                )}
                {error && <p role="alert">{error}</p>}
                <button
                  className="go"
                  disabled={!!error}
                  onClick={() => {
                    if (startSession(c)) router.push(paths(g).play);
                  }}
                >
                  {classic ? "Mulai Latihan" : "Main dengan pengaturan ini"}
                </button>
              </div>
            </details>
          </section>
        )}
      </div>
    </Frame>
  );
}
