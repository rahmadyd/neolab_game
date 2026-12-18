import type {
  ClassicWorldId,
  LogikaGameId,
  KraepelinModeId,
} from "@/types/neolab";
export type Game = ClassicWorldId | LogikaGameId | "kraepelin";
export type Config = {
  game: Game;
  firstPair?: [number, number];
  wide?: boolean;
  count: number;
  seconds: number;
  random: boolean;
  format: "Isian" | "Pilihan" | "Hilang" | "Campuran";
  tables: number[];
  min: number;
  max: number;
  n: number;
  carry: "Bebas" | "Ya" | "Tidak";
  negative: boolean;
  op: string;
  remainder: boolean;
  simple: boolean;
  low: number;
  high: number;
  topic: Topic;
  difficulty: "Easy" | "Medium";
  complexity: number;
  columns: number;
  mode: KraepelinModeId;
};
export const topics = [
  "Variabel",
  "Operator",
  "Percabangan",
  "Perulangan",
  "Logika Boolean",
  "Array",
  "Fungsi",
  "String",
  "Debugging",
  "Campuran",
] as const;
export type Topic = (typeof topics)[number];
export function defaults(game: Game): Config {
  return {
    game,
    count: 10,
    seconds: game === "kraepelin" ? 30 : 0,
    random: game !== "perkalian",
    format: "Isian",
    tables: [2],
    min: game === "bulat" ? -10 : 1,
    max: 10,
    n: 2,
    carry: "Bebas",
    negative: false,
    op: game === "persen" ? "Dasar" : "+",
    remainder: false,
    simple: false,
    low: 2,
    high: 3,
    topic: "Variabel",
    difficulty: "Easy",
    complexity: 2,
    columns: 4,
    mode: "tangga",
  };
}
export function validate(c: Config) {
  const between = (x: number, min: number, max: number) =>
    Number.isSafeInteger(x) && x >= min && x <= max;
  if (
    !between(c.min, c.game === "bulat" ? -100 : 0, 1000) ||
    !between(c.max, c.min, 1000) ||
    !between(c.low, 1, 8) ||
    !between(c.high, c.low, 8) ||
    !between(c.n, 2, 4) ||
    !between(c.columns, 1, 30) ||
    !between(c.count, 0, 100) ||
    !between(c.seconds, c.game === "kraepelin" ? 1 : 0, 3600) ||
    !topics.includes(c.topic) ||
    !["Easy", "Medium"].includes(c.difficulty) ||
    !between(c.complexity, 1, 10)
  )
    return "Periksa batas angka, jumlah soal dan waktu.";
  if (
    ["perkalian", "pembagian"].includes(c.game) &&
    (!c.tables.length ||
      c.tables.length > 30 ||
      c.tables.some(
        (t) => !between(t, c.remainder && c.game === "pembagian" ? 2 : 1, 1000),
      ))
  )
    return "Pilih 1–30 tabel yang valid. Pembagian bersisa perlu pembagi minimal 2.";
  if (c.game === "pecahan" && (c.min < 1 || c.max > 100))
    return "Gunakan penyebut 1–100.";
  if (c.game === "pangkat" && !Number.isSafeInteger(c.max ** c.high))
    return "Hasil terlalu besar. Kecilkan basis atau pangkat.";
  if (
    ["penjumlahan", "pengurangan", "bulat"].includes(c.game) &&
    c.max - c.min > 100
  )
    return "Selisih batas maksimal 100.";
  if (c.firstPair) {
    const [a, b] = c.firstPair;
    if (
      !between(a, c.game === "bulat" ? -1000 : 0, 1000) ||
      !between(b, c.game === "bulat" ? -1000 : 0, 1000)
    )
      return "Gunakan bilangan bulat sampai 1000.";
    if (c.game === "pembagian" && (!b || a % b !== 0))
      return "Pilih pembagi selain nol dengan hasil bulat.";
    if (
      c.game === "pangkat" &&
      (!between(b, 1, 8) || !Number.isSafeInteger(a ** b))
    )
      return "Gunakan pangkat 1–8 dengan hasil lebih kecil.";
    if (c.game === "perkalian" && c.format === "Hilang" && !a && !b)
      return "Pilih salah satu angka selain nol.";
  }
  return "";
}
