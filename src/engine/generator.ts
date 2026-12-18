import { createSeededRng, randInt, shuffle } from "./generators/rng";
import { logikaSource } from "./logika";
import { programSource } from "./program";
import { kraepelinSource } from "./kraepelin";
import { validate, type Config } from "./config";
import { isClassicWorldId } from "@/worlds/catalog";
import type { GeneratedQuestion, LogikaQuestion } from "@/types/neolab";
export type { Config };
export type Question = {
  prompt: string;
  answer: string;
  options?: string[];
  logic?: LogikaQuestion;
  visual?: GeneratedQuestion;
  detail: string;
  simple?: boolean;
  lane?: number;
};
function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : Math.abs(a);
}
export function check(q: Question, v: string) {
  if (q.options) return v === q.answer;
  if (q.simple !== undefined) {
    const m = /^(-?\d{1,7})(?:\/(\d{1,7}))?$/.exec(v.replaceAll(" ", ""));
    if (!m) return false;
    const a = +m[1],
      b = Number(m[2] ?? 1),
      [n, d = 1] = q.answer.split("/").map(Number);
    return b > 0 && a * d === b * n && (!q.simple || gcd(a, b) === 1);
  }
  return v.replace(/\s+/g, " ").toLowerCase() === q.answer;
}
function carrying(nums: number[], sub: boolean) {
  const [a, b] = nums;
  for (let place = 10; place <= 1000; place *= 10) {
    if (
      sub
        ? Math.max(a, b) % place < Math.min(a, b) % place
        : nums.reduce((sum, x) => sum + (x % place), 0) >= place
    )
      return true;
  }
  return false;
}
export function batch(c: Config, seed: string) {
  const error = validate(c);
  if (error) throw Error(error);
  const rng = createSeededRng(seed),
    int = (a: number, b: number) => randInt(a, b, rng);
  const logic = logikaSource(rng),
    program = programSource(rng),
    lane = kraepelinSource(rng);
  const g = c.game,
    width = c.max - c.min + 1;
  const pool: number[][] = [];
  const tables =
    c.wide && g === "perkalian"
      ? Array.from({ length: 99 }, (_, i) => i + 1)
      : [...new Set(c.tables)];
  const operands = g === "penjumlahan" ? c.n : 2;
  function valid(nums: number[]) {
    if (g === "pengurangan" && !c.negative && nums[0] < nums[1]) return false;
    if (g === "bulat" && c.op === "÷")
      return !!nums[1] && nums[0] % nums[1] === 0;
    return (
      g === "bulat" ||
      c.carry === "Bebas" ||
      carrying(nums, g === "pengurangan") === (c.carry === "Ya")
    );
  }
  const fixed =
    g === "kotak-ajaib"
      ? 9
      : g === "target-24"
        ? 4
        : g === "cari-tanda"
          ? c.complexity <= 4
            ? 4
            : 3
          : 0;
  if (fixed) {
    for (let i = 0; i < fixed; i++) pool.push([i]);
  } else if (g === "perkalian" || g === "pembagian") {
    for (const t of tables)
      for (let b = c.min; b <= c.max; b++) pool.push([t, b]);
  } else if (g === "pangkat") {
    for (let a = c.min; a <= c.max; a++)
      for (let b = c.low; b <= c.high; b++) pool.push([a, b]);
  } else if (
    ["penjumlahan", "pengurangan", "bulat"].includes(g) &&
    width ** operands <= 15000
  ) {
    for (let i = 0; i < width ** operands; i++) {
      const nums = Array.from(
        { length: operands },
        (_, j) => c.min + (Math.floor(i / width ** (operands - j - 1)) % width),
      );
      if (valid(nums)) pool.push(nums);
    }
    if (!pool.length)
      throw Error("Tidak ada pasangan yang cocok. Ubah rentang atau operasi.");
  }
  let bag: number[][] = [],
    previous: number[] | undefined;
  let first = c.firstPair;
  if (first) {
    const [a, b] = first;
    const pair = g === "pembagian" ? [b, a / b] : [a, b];
    const index = pool.findIndex(
      (nums) => nums[0] === pair[0] && nums[1] === pair[1],
    );
    if (index >= 0) pool.splice(index, 1);
    first = pair as [number, number];
  }
  function draw() {
    if (first) {
      const pair = first;
      first = undefined;
      return pair;
    }
    if (!pool.length) {
      for (let i = 0; i < 500; i++) {
        const nums = Array.from({ length: operands }, () => int(c.min, c.max));
        if (valid(nums)) return nums;
      }
      throw Error("Coba rentang lain atau pilih Bebas.");
    }
    if (!bag.length) {
      bag = c.random ? shuffle(pool, rng) : [...pool].reverse();
      const end = bag.length - 1;
      if (end > 0 && bag[end] === previous)
        [bag[0], bag[end]] = [bag[end], bag[0]];
    }
    previous = bag.pop();
    return previous ?? [];
  }
  function one(): Question {
    if (!isClassicWorldId(g)) {
      if (g === "kraepelin") throw Error("Gunakan kolom.");
      const q = logic(g, c.complexity, 1, fixed ? draw()[0] : undefined)[0];
      return {
        prompt: q.promptTitle,
        answer: q.correctAnswer,
        detail: q.solutionSteps.join(" "),
        logic: q,
        options: q.options,
      };
    }
    let prompt = "",
      answer = "",
      detail = "",
      hint = "Hitung satu langkah setiap kali.",
      a = 0,
      b = 0;
    const format =
      c.format === "Campuran"
        ? int(0, 3)
        : ["Isian", "Pilihan", "Hilang"].indexOf(c.format);
    if (g === "pemrograman") {
      const p = program(c.topic);
      prompt = p.prompt;
      answer = String(p.answer);
      hint = p.hint;
      detail = p.steps.join(" ");
      if (c.topic === 11) {
        a = int(1, 20);
        b = int(2, 8);
        prompt =
          "Perbaiki keluaran yang salah\nx = " +
          a +
          "\nx = x × " +
          b +
          "\nKeluaran tertulis " +
          (a * b + 1);
        answer = String(a * b);
        detail = a + " × " + b + " = " + answer;
        hint = "Gunakan perkalian.";
      }
    } else if (g === "pecahan") {
      const d = int(c.min, c.max),
        e = int(c.min, c.max),
        x = int(1, d),
        y = int(1, e);
      let n =
        c.op === "+"
          ? x * e + y * d
          : c.op === "-"
            ? x * e - y * d
            : c.op === "×"
              ? x * y
              : x * e;
      let den = c.op === "÷" ? d * y : d * e;
      const factor = gcd(n, den);
      n /= factor;
      den /= factor;
      prompt =
        x +
        "/" +
        d +
        " " +
        c.op +
        " " +
        y +
        "/" +
        e +
        (c.simple ? " (sederhanakan)" : "");
      answer = String(n) + (den === 1 ? "" : "/" + den);
      hint = "Tulis pecahan dengan tanda /.";
    } else if (g === "persen") {
      a = int(1, 19) * 5;
      b = int(1, 50) * 100;
      const part = (a * b) / 100;
      prompt =
        c.op === "Dasar"
          ? a + "% dari " + b
          : "Harga " + b + " setelah " + c.op.toLowerCase() + " " + a + "%?";
      answer = String(
        c.op === "Dasar" ? part : c.op === "Kenaikan" ? b + part : b - part,
      );
      detail = a + "% × " + b + " = " + part + ". Hasil akhir " + answer;
    } else {
      const nums = draw();
      [a, b] = nums;
      const op =
        g === "penjumlahan"
          ? "+"
          : g === "pengurangan"
            ? "-"
            : g === "perkalian"
              ? "×"
              : g === "pangkat"
                ? "^"
                : g === "pembagian"
                  ? "÷"
                  : c.op;
      let result = nums.reduce((x, y) =>
        op === "+"
          ? x + y
          : op === "-"
            ? x - y
            : op === "×"
              ? x * y
              : op === "^"
                ? x ** y
                : x / y,
      );
      if (g === "pembagian") {
        const r = c.remainder ? int(1, a - 1) : 0;
        result = b;
        b = a;
        a = b * result + r;
        if (r) {
          answer = result + " sisa " + r;
          hint = "Contoh jawaban 3 sisa 2";
        }
      }
      answer ||= String(result);
      const parts = g === "pembagian" ? [a, b] : nums;
      prompt = parts.join(" " + op + " ");
      detail = prompt + " = " + answer;
      if (format === 2 && op !== "^" && !(g === "pembagian" && c.remainder)) {
        const idx =
          op === "÷" || (op === "×" && a === 0) ? 0 : parts.length - 1;
        if (op !== "×" || a !== 0 || b !== 0) {
          answer = String(parts[idx]);
          prompt =
            parts.map((v, i) => (i === idx ? "?" : v)).join(" " + op + " ") +
            " = " +
            result;
        }
      } else if (format === 3 && Number.isSafeInteger(+answer)) {
        const shown = result + int(-1, 1);
        if (g === "perkalian")
          prompt =
            a +
            " kotak masing-masing berisi " +
            b +
            " apel. Berapa apel semuanya?";
        else if (int(0, 1))
          return {
            prompt: prompt + " = " + shown + "?",
            answer: shown === result ? "Benar" : "Salah",
            options: ["Benar", "Salah"],
            detail,
          };
        else
          return {
            prompt: prompt + " … " + shown,
            answer: shown === result ? "=" : result > shown ? ">" : "<",
            options: ["<", "=", ">"],
            detail,
          };
      }
    }
    detail ||= prompt + " = " + answer;
    const options =
      format === 1 && Number.isSafeInteger(+answer)
        ? shuffle(
            [
              answer,
              ...[1, 2, 3].map((i) =>
                String(+answer + (+answer > 100 ? -i : i)),
              ),
            ],
            rng,
          )
        : undefined;
    const kind =
      a > 0 && b > 0 && a <= 12 && b <= 12 && format !== 2
        ? g === "perkalian"
          ? "multiplication_grid"
          : g === "penjumlahan" && c.n === 2
            ? "addition_blocks"
            : "text_steps"
        : "text_steps";
    return {
      prompt,
      answer,
      detail,
      options,
      simple: g === "pecahan" ? c.simple : undefined,
      visual: {
        id: prompt,
        factKey: prompt,
        worldId: g,
        prompt,
        correctAnswer: answer,
        inputType: options ? "choice" : "numeric",
        hint,
        visualExplanation: { kind, a, b, summary: detail },
      },
    };
  }
  const seen = new Set<string>();
  let last = "";
  return (): Question[] => {
    if (g === "kraepelin")
      return Array.from({ length: c.columns }, (_, i) => {
        const l = lane(i, c.complexity, c.mode);
        const digits = c.mode === "balik" ? l.digits : [...l.digits].reverse();
        return l.expectedAnswers.map((v, j) => {
          const prompt = digits[j] + " " + l.ops[j] + " " + digits[j + 1];
          return {
            prompt,
            answer: String(v),
            lane: i,
            detail: "Angka satuan " + v,
          };
        });
      }).flat();
    return Array.from({ length: c.count || 20 }, () => {
      let q = one();
      if (pool.length) return q;
      for (let i = 0; i <= 40; i++) {
        const p = q.logic,
          key = JSON.stringify([
            q.prompt,
            p?.rows,
            p?.sequence,
            p?.magicGrid,
            p?.sudokuGrid,
            p?.pohon,
            p?.storyBody,
            p?.expressionPrompt,
            p?.cubeHeights,
          ]);
        if (!seen.has(key) || i === 40) {
          if (seen.size >= 128 || i === 40) seen.clear();
          seen.add(key);
          last = key;
          break;
        }
        if (i === 20) {
          seen.clear();
          seen.add(last);
        }
        q = one();
      }
      return q;
    });
  };
}
