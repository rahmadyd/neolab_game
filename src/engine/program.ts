import * as random from "./generators/rng";
interface ProgrammingPuzzle {
  kind: string;
  prompt: string;
  answer: number;
  hint: string;
  steps: string[];
}

export function programSource(rng: random.RngFn) {
  const randInt = (a: number, b: number) => random.randInt(a, b, rng);
  const pickOne = <T>(a: T[]) => random.pickOne(a, rng);
  function generateProgrammingQuestion(topic: number): ProgrammingPuzzle {
    const lv = Math.max(1, Math.min(10, topic));

    if (lv === 1) {
      const start = randInt(2, 5);
      const add = randInt(2, 5);
      const times = pickOne([2, 3]);
      const answer = (start + add) * times;
      return {
        kind: "urutan",
        prompt: `a = ${start}\na = a + ${add}\na = a × ${times}\na = ?`,
        answer,
        hint: "Kerjakan dari baris paling atas. Setiap baris mengganti nilai a.",
        steps: [
          `a mulai ${start}.`,
          `a = ${start} + ${add} = ${start + add}.`,
          `a = ${start + add} × ${times} = ${answer}.`,
        ],
      };
    }

    if (lv === 2) {
      const x0 = randInt(3, 7);
      const plus = randInt(2, 5);
      const minus = randInt(1, 3);
      const y = x0 + plus;
      const answer = y - minus;
      return {
        kind: "variabel",
        prompt: `x = ${x0}\ny = x + ${plus}\nx = y − ${minus}\nx = ?`,
        answer,
        hint: "Hitung y dulu, lalu pakai nilai y di baris terakhir.",
        steps: [
          `y = ${x0} + ${plus} = ${y}.`,
          `x = ${y} − ${minus} = ${answer}.`,
        ],
      };
    }

    if (lv === 3) {
      const a = randInt(2, 9);
      let b = randInt(2, 9);
      if (a === b) b = b === 9 ? 2 : b + 1;
      return {
        kind: "tukar",
        prompt: `a = ${a}\nb = ${b}\nt = a\na = b\nb = t\na = ?`,
        answer: b,
        hint: "t menyimpan nilai a sementara, jadi a bisa diisi nilai b tanpa hilang.",
        steps: [
          `t = a = ${a}.`,
          `a = b = ${b}.`,
          `b = t = ${a}. Jadi a sekarang ${b}.`,
        ],
      };
    }

    if (lv === 4) {
      const n = randInt(5, 9);
      const limit = randInt(3, 6);
      const big = randInt(10, 18);
      const small = big + randInt(3, 9);
      const answer = n > limit ? big : small;
      return {
        kind: "jika",
        prompt: `n = ${n}\njika n > ${limit}:\n  hasil = ${big}\nlainnya:\n  hasil = ${small}\nhasil = ?`,
        answer,
        hint: "Cek dulu apakah n lebih besar dari batas, baru pilih cabang yang benar.",
        steps: [
          `${n} > ${limit}? ${n > limit ? "Ya" : "Tidak"}.`,
          `Jadi hasil = ${answer}.`,
        ],
      };
    }

    if (lv === 5) {
      const a0 = randInt(2, 4);
      const add = randInt(2, 3);
      const mid = a0 + add;
      const limit = randInt(4, 6);
      const answer = mid > limit ? mid * 2 : mid + 10;
      return {
        kind: "bos-algoritma",
        prompt: `a = ${a0}\na = a + ${add}\njika a > ${limit}:\n  hasil = a × 2\nlainnya:\n  hasil = a + 10\nhasil = ?`,
        answer,
        hint: "Selesaikan a dulu, lalu baru cek kondisi jika.",
        steps: [
          `a = ${a0} + ${add} = ${mid}.`,
          `${mid} > ${limit}? ${mid > limit ? "Ya" : "Tidak"}.`,
          mid > limit
            ? `hasil = ${mid} × 2 = ${answer}.`
            : `hasil = ${mid} + 10 = ${answer}.`,
        ],
      };
    }

    if (lv === 6) {
      const n = randInt(2, 9);
      const even = n % 2 === 0;
      const answer = even ? n * 10 : n + 1;
      return {
        kind: "genap",
        prompt: `n = ${n}\njika n genap:\n  n = n × 10\nlainnya:\n  n = n + 1\nn = ?`,
        answer,
        hint: "Bilangan genap habis dibagi 2: 2, 4, 6, 8. Selain itu masuk cabang lainnya.",
        steps: [`${n} ${even ? "genap" : "ganjil"}.`, `n = ${answer}.`],
      };
    }

    if (lv === 7) {
      const start = randInt(1, 4);
      const inc = randInt(2, 5);
      const times = randInt(2, 4);
      let cur = start;
      const trace = [`x = ${start}.`];
      for (let i = 1; i <= times; i++) {
        cur += inc;
        trace.push(`Putaran ${i}: x = ${cur}.`);
      }
      return {
        kind: "ulang",
        prompt: `x = ${start}\nulang ${times} kali:\n  x = x + ${inc}\nx = ?`,
        answer: cur,
        hint: "Blok diulang sebanyak angka setelah ulang. Tambah terus dari nilai terakhir.",
        steps: trace,
      };
    }

    if (lv === 8) {
      const inc = randInt(2, 4);
      const times = randInt(3, 5);
      const trace = ["total = 0."];
      let total = 0;
      for (let i = 1; i <= times; i++) {
        total += inc;
        trace.push(`Putaran ${i}: total = ${total}.`);
      }
      return {
        kind: "total",
        prompt: `total = 0\nulang ${times} kali:\n  total = total + ${inc}\ntotal = ?`,
        answer: total,
        hint: `Tambahkan ${inc} berulang kali, mulai dari 0.`,
        steps: trace,
      };
    }

    if (lv === 9) {
      const a = randInt(11, 30);
      const b = randInt(3, 7);
      const answer = a % b;
      const base = b * Math.floor(a / b);
      return {
        kind: "sisa-bagi",
        prompt: `sisa = ${a} % ${b}\nsisa = ?`,
        answer,
        hint: "% artinya sisa bagi. Cari kelipatan terbesar pembagi yang tidak melebihi angka pertama.",
        steps: [
          `${b} × ${Math.floor(a / b)} = ${base}.`,
          `sisa = ${a} − ${base} = ${answer}.`,
        ],
      };
    }

    let x = randInt(1, 3);
    const start = x;
    const times = 3;
    const mul = 2;
    const limit = randInt(4, 6);
    const dec = 1;
    const trace = [`x = ${start}.`];
    for (let i = 1; i <= times; i++) {
      x *= mul;
      const afterMul = x;
      if (x > limit) {
        x -= dec;
        trace.push(
          `Putaran ${i}: ${afterMul} > ${limit}, jadi x = ${afterMul} − ${dec} = ${x}.`,
        );
      } else {
        trace.push(`Putaran ${i}: x = ${afterMul}.`);
      }
    }
    return {
      kind: "bos-kode",
      prompt: `x = ${start}\nulang ${times} kali:\n  x = x × ${mul}\n  jika x > ${limit}: x = x − ${dec}\nx = ?`,
      answer: x,
      hint: "Tiap putaran: kalikan dulu, lalu kurangi hanya jika hasilnya lebih besar dari batas.",
      steps: trace,
    };
  }

  return generateProgrammingQuestion;
}
