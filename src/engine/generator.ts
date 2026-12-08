import { pickOne, randInt, shuffle } from "@/engine/generators/rng";
import type {
  ClassicWorldId,
  FactStat,
  GeneratedQuestion,
  ModeId,
} from "@/types/neolab";

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function buildChoiceOptions(
  correctNum: number,
  spread: number[],
  allowNegative = false
): string[] {
  const chosen = new Set<number>([correctNum]);
  for (const offset of shuffle(spread)) {
    if (chosen.size >= 4) break;
    const val = correctNum + offset;
    if ((allowNegative || val >= 0) && !chosen.has(val)) {
      chosen.add(val);
    }
  }
  let fallback = 1;
  while (chosen.size < 4) {
    if (!chosen.has(correctNum + fallback)) chosen.add(correctNum + fallback);
    fallback++;
  }
  return shuffle(Array.from(chosen)).map(String);
}

const STORY_TEMPLATES_ADD = [
  (a: number, b: number) =>
    `Neo mengumpulkan ${a} baut biru lalu menemukan ${b} baut lagi. Berapa jumlah baut Neo sekarang?`,
  (a: number, b: number) =>
    `Di markas ada ${a} stiker bintang, lalu teman Neo memberi ${b} stiker tambahan. Jadi berapa semuanya?`,
];

const STORY_TEMPLATES_MUL = [
  (a: number, b: number) =>
    `Neo punya ${a} kotak berisi masing-masing ${b} baterai. Berapa jumlah seluruh baterai?`,
  (a: number, b: number) =>
    `Ada ${a} baris kursi di markas robot. Setiap baris ada ${b} kursi. Berapa total kursinya?`,
];

function generateAdditionPair(level: number): { a: number; b: number; story?: string } {
  const lv = Math.max(1, Math.min(10, level));
  if (lv === 1) {
    const a = randInt(1, 7);
    return { a, b: randInt(1, 10 - a) };
  }
  if (lv === 2) {
    const a = randInt(3, 10);
    return { a, b: randInt(Math.max(2, 11 - a), 10) };
  }
  if (lv === 3) {
    const tens = randInt(1, 8);
    const ones = randInt(0, 7);
    return { a: tens * 10 + ones, b: randInt(1, 9 - ones) };
  }
  if (lv === 4) {
    const tens = randInt(1, 8);
    const ones = randInt(2, 9);
    return { a: tens * 10 + ones, b: randInt(10 - ones, 9) };
  }
  if (lv === 5) {
    const a = randInt(14, 48);
    const b = randInt(5, 19);
    return { a, b, story: Math.random() < 0.45 ? pickOne(STORY_TEMPLATES_ADD)(a, b) : undefined };
  }
  if (lv === 6) {
    const a1 = randInt(1, 7);
    const a2 = randInt(1, 7);
    return { a: a1 * 10 + a2, b: randInt(1, 9 - a1) * 10 + randInt(1, 9 - a2) };
  }
  if (lv === 7) {
    const a1 = randInt(1, 4);
    const a2 = randInt(4, 9);
    return { a: a1 * 10 + a2, b: randInt(1, 4) * 10 + randInt(10 - a2, 9) };
  }
  if (lv === 8) return { a: randInt(26, 89), b: randInt(17, 89) };
  if (lv === 9) return { a: randInt(115, 580), b: randInt(105, 415) };
  const a = randInt(125, 450);
  const b = randInt(65, 295);
  return { a, b, story: Math.random() < 0.45 ? pickOne(STORY_TEMPLATES_ADD)(a, b) : undefined };
}

function generateMultiplicationPair(
  level: number,
  selectedTables?: number[]
): { a: number; b: number; story?: string } {
  if (selectedTables && selectedTables.length > 0) {
    const table = pickOne(selectedTables);
    const factor = randInt(2, 12);
    return Math.random() < 0.5 ? { a: table, b: factor } : { a: factor, b: table };
  }
  const lv = Math.max(1, Math.min(10, level));
  if (lv === 1) return { a: pickOne([2, 5, 10]), b: randInt(1, 9) };
  if (lv === 2) return { a: pickOne([3, 4]), b: randInt(2, 9) };
  if (lv === 3) return { a: pickOne([6, 7]), b: randInt(2, 9) };
  if (lv === 4) return { a: pickOne([8, 9]), b: randInt(2, 9) };
  if (lv === 5) {
    const a = randInt(2, 9);
    const b = randInt(2, 10);
    return { a, b, story: Math.random() < 0.35 ? pickOne(STORY_TEMPLATES_MUL)(a, b) : undefined };
  }
  if (lv === 6) return { a: pickOne([11, 12]), b: randInt(2, 9) };
  if (lv === 7) return { a: randInt(1, 4) * 10 + randInt(1, 3), b: randInt(2, 3) };
  if (lv === 8) return { a: randInt(14, 49), b: randInt(3, 8) };
  if (lv === 9) return { a: randInt(11, 24), b: randInt(11, 19) };
  const a = randInt(12, 35);
  const b = randInt(4, 12);
  return { a, b, story: Math.random() < 0.4 ? pickOne(STORY_TEMPLATES_MUL)(a, b) : undefined };
}

function generateSubtractionPair(level: number): { a: number; b: number; story?: string } {
  const lv = Math.max(1, Math.min(10, level));
  if (lv === 1) {
    const b = randInt(1, 6);
    return { a: randInt(b + 1, 10), b };
  }
  if (lv === 2) {
    const b = randInt(2, 9);
    return { a: randInt(10, 20), b };
  }
  if (lv <= 4) {
    const b = randInt(2, 9);
    return { a: randInt(15, 89), b };
  }
  if (lv === 5) {
    const b = randInt(7, 25);
    const a = randInt(b + 8, 65);
    return {
      a,
      b,
      story:
        Math.random() < 0.4
          ? `Neo punya ${a} kelereng lalu memberikan ${b} kelereng ke temannya. Berapa sisa kelereng Neo?`
          : undefined,
    };
  }
  if (lv <= 8) {
    const b = randInt(12, 65);
    return { a: randInt(b + 10, 99), b };
  }
  const b = randInt(45, 290);
  return { a: randInt(b + 50, 680), b };
}

function generateDivisionPair(level: number): { a: number; b: number } {
  const lv = Math.max(1, Math.min(10, level));
  let b = 2;
  let q = 3;
  if (lv === 1) {
    b = pickOne([2, 5, 10]);
    q = randInt(1, 9);
  } else if (lv === 2) {
    b = pickOne([3, 4]);
    q = randInt(2, 9);
  } else if (lv === 3) {
    b = pickOne([6, 7]);
    q = randInt(2, 9);
  } else if (lv === 4) {
    b = pickOne([8, 9]);
    q = randInt(2, 9);
  } else if (lv === 5) {
    b = randInt(2, 10);
    q = randInt(2, 10);
  } else if (lv === 6) {
    b = pickOne([11, 12]);
    q = randInt(2, 9);
  } else if (lv <= 8) {
    b = randInt(3, 9);
    q = randInt(11, 28);
  } else {
    b = randInt(6, 15);
    q = randInt(12, 32);
  }
  return { a: b * q, b };
}

function parseFactKey(
  factKey: string,
  worldId: ClassicWorldId
): { a: number; b: number } | null {
  if (worldId !== "penjumlahan" && worldId !== "perkalian") return null;
  const sep = worldId === "penjumlahan" ? "+" : "x";
  const parts = factKey.split(sep).map(Number);
  if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return null;
  }
  return { a: parts[0], b: parts[1] };
}

function pickReviewFacts(
  worldId: ClassicWorldId,
  factStats: Record<string, FactStat>,
  limit: number
): { a: number; b: number }[] {
  if (worldId !== "penjumlahan" && worldId !== "perkalian") return [];
  const nowMs = Date.now();
  const candidates = Object.values(factStats)
    .filter((f) => f.worldId === worldId && (f.wrong > 0 || new Date(f.nextReviewAt).getTime() <= nowMs))
    .sort((a, b) => {
      const aScore = a.wrong * 3 + (new Date(a.nextReviewAt).getTime() <= nowMs ? 2 : 0);
      const bScore = b.wrong * 3 + (new Date(b.nextReviewAt).getTime() <= nowMs ? 2 : 0);
      return bScore - aScore;
    });

  const out: { a: number; b: number }[] = [];
  for (const c of candidates) {
    if (out.length >= limit) break;
    const parsed = parseFactKey(c.factKey, worldId);
    if (parsed) out.push(parsed);
  }
  return out;
}

export function buildQuestion(
  worldId: ClassicWorldId,
  level: number,
  mode: ModeId,
  selectedTables?: number[],
  forcedPair?: { a: number; b: number }
): GeneratedQuestion {
  const lv = Math.max(1, Math.min(10, level));
  const inputType: "numeric" | "choice" = mode === "pilih" ? "choice" : "numeric";

  // Specialized worlds: pecahan, persen, bulat, pangkat
  if (worldId === "pecahan") {
    const denoms = lv <= 2 ? [2, 3, 4] : lv <= 5 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8];
    const den = pickOne(denoms);
    const num = lv === 1 ? 1 : randInt(1, den - 1);
    const mult = lv <= 3 ? randInt(2, 6) : randInt(4, 14);
    const whole = den * mult;
    const result = num * mult;

    let prompt = `${num}/${den} dari ${whole}`;
    let answerNum = result;
    if (mode === "hilang") {
      prompt = `${num}/${den} dari ? = ${result}`;
      answerNum = whole;
    }

    return {
      id: makeId("pec"),
      worldId,
      level: lv,
      factKey: `${num}/${den}*${whole}`,
      prompt,
      inputType,
      correctAnswer: String(answerNum),
      options: inputType === "choice" ? buildChoiceOptions(answerNum, [-6, -3, -2, 2, 3, 6, 8]) : undefined,
      hint: `Bagi ${whole} dengan penyebut (${den}) dulu menjadi ${mult}, lalu kalikan pembilang (${num}).`,
      visualExplanation: {
        kind: "text_steps",
        a: whole,
        b: den,
        summary: `${whole} dibagi ${den} sama dengan ${mult}. Lalu ${mult} × ${num} = ${result}.`,
      },
      expectedDigits: String(answerNum).length,
    };
  }

  if (worldId === "persen") {
    const pcts = lv <= 2 ? [10, 50] : lv <= 4 ? [10, 20, 25, 50] : [10, 15, 20, 25, 30, 50, 75];
    const pct = pickOne(pcts);
    const stepBase = pct === 25 || pct === 75 ? 4 : pct === 15 ? 20 : 10;
    const mult = lv <= 4 ? randInt(2, 10) : randInt(4, 25);
    const base = stepBase * mult;
    const result = Math.round((pct / 100) * base);

    let prompt = `${pct}% dari ${base}`;
    let answerNum = result;
    if (mode === "hilang") {
      prompt = `${pct}% dari ? = ${result}`;
      answerNum = base;
    }

    return {
      id: makeId("prs"),
      worldId,
      level: lv,
      factKey: `${pct}%*${base}`,
      prompt,
      inputType,
      correctAnswer: String(answerNum),
      options: inputType === "choice" ? buildChoiceOptions(answerNum, [-10, -5, -2, 2, 5, 10, 15]) : undefined,
      hint: `Cari 10% dari ${base} (${base / 10}) atau bagi ke pecahan sederhana seperti 25% = 1/4.`,
      visualExplanation: {
        kind: "text_steps",
        a: pct,
        b: base,
        summary: `${pct}% artinya ${pct}/100. (${pct} × ${base}) ÷ 100 = ${result}.`,
      },
      expectedDigits: String(answerNum).length,
    };
  }

  if (worldId === "bulat") {
    const op = lv <= 4 ? (Math.random() < 0.55 ? "+" : "-") : lv <= 7 ? "×" : pickOne(["+", "-", "×"]);
    let a = randInt(-12, 12);
    let b = randInt(-10, 10);
    if (a >= 0 && b >= 0) a = -randInt(2, 12);
    if (b === 0) b = -3;
    const ans = op === "+" ? a + b : op === "-" ? a - b : a * b;
    const bStr = b < 0 ? `(${b})` : String(b);

    let prompt = `${a} ${op} ${bStr}`;
    let answerNum = ans;
    if (mode === "hilang") {
      prompt = `${a} ${op} ? = ${ans}`;
      answerNum = b;
    }

    return {
      id: makeId("blt"),
      worldId,
      level: lv,
      factKey: `${a}${op}${b}`,
      prompt,
      inputType,
      allowNegative: true,
      correctAnswer: String(answerNum),
      options: inputType === "choice" ? buildChoiceOptions(answerNum, [-6, -3, -2, 2, 3, 6], true) : undefined,
      hint:
        op === "×"
          ? "Tanda sama menghasilkan positif (+), tanda berbeda menghasilkan negatif (-)."
          : "Bayangkan garis bilangan: tambah (+) geser ke kanan, kurang (-) geser ke kiri.",
      visualExplanation: {
        kind: "text_steps",
        a,
        b,
        summary: `${a} ${op} ${bStr} = ${ans}.`,
      },
      expectedDigits: String(answerNum).length,
    };
  }

  if (worldId === "pangkat") {
    const isRoot = lv >= 3 && Math.random() < 0.4;
    const isCube = lv === 4 || (lv >= 8 && Math.random() < 0.35);
    let prompt = "";
    let answerNum = 0;
    let summary = "";

    if (isCube) {
      const base = randInt(2, 5);
      const val = base * base * base;
      prompt = mode === "hilang" ? `?³ = ${val}` : `${base}³`;
      answerNum = mode === "hilang" ? base : val;
      summary = `${base}³ = ${base} × ${base} × ${base} = ${val}.`;
    } else if (isRoot) {
      const root = lv <= 5 ? randInt(2, 10) : randInt(6, 18);
      const sq = root * root;
      prompt = mode === "hilang" ? `√? = ${root}` : `√${sq}`;
      answerNum = mode === "hilang" ? sq : root;
      summary = `Karena ${root} × ${root} = ${sq}, maka √${sq} = ${root}.`;
    } else {
      const base = lv === 1 ? randInt(1, 6) : lv <= 5 ? randInt(3, 12) : randInt(7, 18);
      const sq = base * base;
      prompt = mode === "hilang" ? `?² = ${sq}` : `${base}²`;
      answerNum = mode === "hilang" ? base : sq;
      summary = `${base}² artinya ${base} × ${base} = ${sq}.`;
    }

    return {
      id: makeId("pgk"),
      worldId,
      level: lv,
      factKey: prompt,
      prompt,
      inputType,
      correctAnswer: String(answerNum),
      options: inputType === "choice" ? buildChoiceOptions(answerNum, [-8, -4, -2, 2, 4, 8, 12]) : undefined,
      hint: isRoot
        ? "Cari bilangan yang jika dikalikan dirinya sendiri menghasilkan angka di dalam akar."
        : "Pangkat dua artinya bilangan dikalikan dengan dirinya sendiri.",
      visualExplanation: {
        kind: "text_steps",
        a: answerNum,
        b: 2,
        summary,
      },
      expectedDigits: String(answerNum).length,
    };
  }

  // Standard arithmetic worlds: penjumlahan, perkalian, pengurangan, pembagian
  const pair =
    forcedPair ??
    (worldId === "penjumlahan"
      ? generateAdditionPair(lv)
      : worldId === "perkalian"
        ? generateMultiplicationPair(lv, selectedTables)
        : worldId === "pengurangan"
          ? generateSubtractionPair(lv)
          : generateDivisionPair(lv));

  const { a, b } = pair;
  const storyText = (pair as { story?: string }).story;
  const symbol =
    worldId === "penjumlahan"
      ? "+"
      : worldId === "perkalian"
        ? "×"
        : worldId === "pengurangan"
          ? "-"
          : "÷";
  const result =
    worldId === "penjumlahan"
      ? a + b
      : worldId === "perkalian"
        ? a * b
        : worldId === "pengurangan"
          ? a - b
          : Math.round(a / b);

  const factKey = `${a}${symbol === "×" ? "x" : symbol}${b}`;
  let prompt = `${a} ${symbol} ${b}`;
  let answerNum = result;
  let hint = "";

  if (mode === "hilang" && !storyText) {
    const hideFirst = Math.random() < 0.5;
    if (hideFirst) {
      prompt = `? ${symbol} ${b} = ${result}`;
      answerNum = a;
    } else {
      prompt = `${a} ${symbol} ? = ${result}`;
      answerNum = b;
    }
    hint =
      worldId === "penjumlahan"
        ? `Coba kurangi ${result} dengan ${hideFirst ? b : a}.`
        : worldId === "pengurangan"
          ? hideFirst
            ? `Jumlahkan ${result} + ${b}!`
            : `Kurangi ${a} dengan ${result}!`
          : worldId === "perkalian"
            ? `Ingat: ${result} dibagi ${hideFirst ? b : a} hasilnya berapa?`
            : hideFirst
              ? `Kalikan ${b} dengan ${result}!`
              : `Bagi ${a} dengan ${result}!`;
  } else {
    hint =
      worldId === "penjumlahan"
        ? `Pisahkan puluhan dan satuan atau hitung maju dari angka yang lebih besar.`
        : worldId === "pengurangan"
          ? `Hitung jarak mundur dari ${a} sebanyak ${b} langkah.`
          : worldId === "perkalian"
            ? `Bayangkan ${a} kelompok yang masing-masing berisi ${b} benda.`
            : `Tanyakan: angka berapa jika dikali ${b} hasilnya ${a}?`;
  }

  const spread =
    answerNum <= 20
      ? [-3, -2, -1, 1, 2, 3]
      : [-10, -4, -2, -1, 1, 2, 4, 10];

  const visualKind =
    worldId === "penjumlahan"
      ? "addition_blocks"
      : worldId === "perkalian"
        ? "multiplication_grid"
        : "text_steps";

  return {
    id: makeId(worldId.slice(0, 3)),
    worldId,
    level: lv,
    factKey,
    prompt,
    storyText,
    inputType,
    correctAnswer: String(answerNum),
    options: inputType === "choice" ? buildChoiceOptions(answerNum, spread) : undefined,
    hint,
    visualExplanation: {
      kind: visualKind,
      a,
      b,
      summary: `${a} ${symbol} ${b} = ${result}.`,
    },
    expectedDigits: String(answerNum).length,
  };
}

export function generateLevelQuestions(params: {
  worldId: ClassicWorldId;
  level: number;
  mode: ModeId;
  count: number;
  factStats: Record<string, FactStat>;
  selectedTables?: number[];
}): GeneratedQuestion[] {
  const { worldId, level, mode, count, factStats, selectedTables } = params;
  const reviewFacts =
    selectedTables && selectedTables.length > 0
      ? []
      : pickReviewFacts(worldId, factStats, Math.min(3, Math.floor(count / 4)));

  const list: GeneratedQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const forced = i < reviewFacts.length ? reviewFacts[i] : undefined;
    list.push(buildQuestion(worldId, level, mode, selectedTables, forced));
  }
  return shuffle(list);
}
