import * as random from "./generators/rng";
import type {
  FruitKey,
  LogikaGameId,
  LogikaQuestion,
  TimbanganRow,
} from "@/types/neolab";

const FRUIT_LABELS: Record<FruitKey, string> = {
  apel: "Apel",
  pisang: "Pisang",
  jeruk: "Jeruk",
  anggur: "Anggur",
};

export function logikaSource(rng: random.RngFn) {
  const randInt = (a: number, b: number) => random.randInt(a, b, rng);
  const pickOne = <T>(a: T[]) => random.pickOne(a, rng);
  const shuffle = <T>(a: T[]) => random.shuffle(a, rng);
  function makeId(prefix: string): string {
    return `${prefix}-${rng().toString(36).slice(2, 9)}`;
  }

  function buildOptions(correct: number, deltas: number[]): string[] {
    const chosen = new Set<number>([correct]);
    for (const d of shuffle(deltas)) {
      if (chosen.size >= 4) break;
      const val = correct + d;
      if (val > 0 && !chosen.has(val)) {
        chosen.add(val);
      }
    }
    let step = 1;
    while (chosen.size < 4) {
      if (!chosen.has(correct + step)) chosen.add(correct + step);
      step++;
    }
    return shuffle(Array.from(chosen)).map(String);
  }

  function generateTimbanganQuestion(complexity: number): LogikaQuestion {
    const lv = Math.max(1, Math.min(10, complexity));
    const fruits = shuffle<FruitKey>(["apel", "pisang", "jeruk", "anggur"]);
    const f1 = fruits[0];
    const f2 = fruits[1];
    const f3 = fruits[2];

    const v1 = lv <= 3 ? randInt(2, 6) : randInt(3, 12);
    let v2 = lv <= 3 ? randInt(1, 6) : randInt(2, 11);
    if (v2 === v1) v2 = v1 + 1;
    let v3 = randInt(2, 9);
    if (v3 === v1 || v3 === v2) v3 = v2 + 2;

    let rows: TimbanganRow[] = [];
    let targetFruit: FruitKey = f2;
    let correctNum = v2;
    let hints: [string, string, string];
    let solutionSteps: string[];

    if (lv <= 2) {
      rows = [
        { leftFruits: [f1, f1], rightValue: v1 * 2 },
        { leftFruits: [f1, f2], rightValue: v1 + v2 },
      ];
      hints = [
        `Lihat timbangan pertama yang buahnya sama (${FRUIT_LABELS[f1]}).`,
        `Karena 2 ${FRUIT_LABELS[f1]} = ${v1 * 2}, maka 1 ${FRUIT_LABELS[f1]} = ${v1}.`,
        `${v1} + ${FRUIT_LABELS[f2]} = ${v1 + v2}, jadi ${FRUIT_LABELS[f2]} = ${v2}.`,
      ];
      solutionSteps = [
        `${FRUIT_LABELS[f1]} + ${FRUIT_LABELS[f1]} = ${v1 * 2}, artinya 1 ${FRUIT_LABELS[f1]} = ${v1}.`,
        `${v1} + ${FRUIT_LABELS[f2]} = ${v1 + v2}, sehingga ${FRUIT_LABELS[f2]} = ${v2}.`,
      ];
    } else if (lv <= 4) {
      rows = [
        { leftFruits: [f1, f1, f1], rightValue: v1 * 3 },
        { leftFruits: [f1, f2], rightValue: v1 + v2 },
      ];
      hints = [
        `Bagi angka di timbangan pertama dengan 3 untuk tahu nilai ${FRUIT_LABELS[f1]}.`,
        `3 ${FRUIT_LABELS[f1]} = ${v1 * 3}, jadi 1 ${FRUIT_LABELS[f1]} = ${v1}.`,
        `${v1} + ${FRUIT_LABELS[f2]} = ${v1 + v2}, jadi ${FRUIT_LABELS[f2]} = ${v2}.`,
      ];
      solutionSteps = [
        `3 ${FRUIT_LABELS[f1]} = ${v1 * 3}, jadi 1 ${FRUIT_LABELS[f1]} = ${v1}.`,
        `Masukkan ke timbangan kedua: ${v1} + ${FRUIT_LABELS[f2]} = ${v1 + v2}, jadi ${FRUIT_LABELS[f2]} = ${v2}.`,
      ];
    } else if (lv <= 7) {
      rows = [
        { leftFruits: [f1, f1], rightValue: v1 * 2 },
        { leftFruits: [f1, f2], rightValue: v1 + v2 },
        { leftFruits: [f2, f3], rightValue: v2 + v3 },
      ];
      targetFruit = f3;
      correctNum = v3;
      hints = [
        `Mulai dari timbangan paling atas, lalu lanjut berurutan ke bawah.`,
        `1 ${FRUIT_LABELS[f1]} = ${v1}, maka ${FRUIT_LABELS[f2]} = ${v2}.`,
        `${v2} + ${FRUIT_LABELS[f3]} = ${v2 + v3}, sehingga ${FRUIT_LABELS[f3]} = ${v3}.`,
      ];
      solutionSteps = [
        `Dari timbangan 1: ${FRUIT_LABELS[f1]} = ${v1}.`,
        `Dari timbangan 2: ${FRUIT_LABELS[f2]} = ${v1 + v2} - ${v1} = ${v2}.`,
        `Dari timbangan 3: ${FRUIT_LABELS[f3]} = ${v2 + v3} - ${v2} = ${v3}.`,
      ];
    } else {
      const sumPair = v1 + v2;
      const sumTriple = v1 * 2 + v2;
      rows = [
        { leftFruits: [f1, f2], rightValue: sumPair },
        { leftFruits: [f1, f1, f2], rightValue: sumTriple },
      ];
      const askFirst = lv % 2 === 0;
      targetFruit = askFirst ? f1 : f2;
      correctNum = askFirst ? v1 : v2;
      hints = [
        `Bandingkan timbangan ke-1 dan ke-2: bedanya hanya ada 1 ${FRUIT_LABELS[f1]} tambahan.`,
        `1 ${FRUIT_LABELS[f1]} = ${sumTriple} - ${sumPair} = ${v1}.`,
        askFirst
          ? `Jadi nilai ${FRUIT_LABELS[f1]} adalah ${v1}.`
          : `Karena ${v1} + ${FRUIT_LABELS[f2]} = ${sumPair}, maka ${FRUIT_LABELS[f2]} = ${v2}.`,
      ];
      solutionSteps = [
        `Selisih timbangan ke-2 dan ke-1 adalah 1 ${FRUIT_LABELS[f1]}: ${sumTriple} - ${sumPair} = ${v1}.`,
        `Masukkan ke timbangan ke-1: ${v1} + ${FRUIT_LABELS[f2]} = ${sumPair}, jadi ${FRUIT_LABELS[f2]} = ${v2}.`,
      ];
    }

    return {
      id: makeId("tim"),
      gameId: "timbangan-ajaib",

      promptTitle: `Berapa nilai 1 ${FRUIT_LABELS[targetFruit]}?`,
      rows,
      targetFruit,
      fruitValues: { [f1]: v1, [f2]: v2, [f3]: v3 },
      options: buildOptions(correctNum, [-3, -2, -1, 1, 2, 3, 4]),
      correctAnswer: String(correctNum),
      hints,
      solutionSteps,
    };
  }

  function generatePolaLogikaQuestion(complexity: number): LogikaQuestion {
    const lv = Math.max(1, Math.min(10, complexity));
    let seq: number[] = [];
    let missingIndex = 4;
    let correctNum = 0;
    let hints: [string, string, string];
    let solutionSteps: string[];

    if (lv <= 2) {
      const start = randInt(2, 12);
      const step = randInt(2, 6);
      seq = [0, 1, 2, 3, 4].map((i) => start + i * step);
      correctNum = seq[missingIndex];
      hints = [
        "Perhatikan selisih antar kotak dari kiri ke kanan.",
        `Setiap langkah selalu bertambah ${step}.`,
        `${seq[3]} + ${step} = ${correctNum}.`,
      ];
      solutionSteps = [
        `Polanya bertambah ${step} di setiap kotak.`,
        `${seq[3]} + ${step} = ${correctNum}.`,
      ];
    } else if (lv <= 4) {
      const start = pickOne([1, 2, 3]);
      const ratio = pickOne([2, 3]);
      seq = [0, 1, 2, 3, 4].map((i) => start * Math.pow(ratio, i));
      missingIndex = lv === 4 ? 3 : 4;
      correctNum = seq[missingIndex];
      hints = [
        "Angkanya membesar cepat, coba cek perkaliannya!",
        `Setiap kotak dikali ${ratio} dari angka sebelumnya.`,
        `Angka di kotak kosong adalah ${seq[missingIndex - 1]} × ${ratio} = ${correctNum}.`,
      ];
      solutionSteps = [
        `Aturannya adalah kali ${ratio} untuk setiap langkah.`,
        `${seq[missingIndex - 1]} × ${ratio} = ${correctNum}.`,
      ];
    } else if (lv <= 6) {
      const startN = randInt(1, 3);
      seq = [0, 1, 2, 3, 4].map((i) => (startN + i) * (startN + i));
      correctNum = seq[missingIndex];
      hints = [
        "Coba perhatikan selisihnya: +3, +5, +7... atau bilangan kuadrat.",
        `Ini adalah hasil kuadrat berurutan mulai dari ${startN}².`,
        `Kotak ke-5 adalah (${startN + 4})² = ${correctNum}.`,
      ];
      solutionSteps = [
        `Barisan bilangan kuadrat: ${startN}² sampai ${startN + 4}².`,
        `(${startN + 4}) × (${startN + 4}) = ${correctNum}.`,
      ];
    } else if (lv <= 8) {
      const a = randInt(1, 5);
      const b = randInt(2, 7);
      seq = [a, b, a + b, b + (a + b), a + b + (b + a + b)];
      correctNum = seq[missingIndex];
      hints = [
        "Jumlahkan dua kotak di sebelah kiri untuk mendapatkan kotak berikutnya.",
        `Cek: ${seq[0]} + ${seq[1]} = ${seq[2]}.`,
        `Jadi ${seq[2]} + ${seq[3]} = ${correctNum}.`,
      ];
      solutionSteps = [
        `Aturan Fibonacci: tiap angka adalah jumlah dua angka sebelumnya.`,
        `${seq[2]} + ${seq[3]} = ${correctNum}.`,
      ];
    } else {
      const start = randInt(2, 5);
      const add = randInt(1, 4);
      seq = [start];
      for (let i = 0; i < 4; i++) seq.push(seq[i] * 2 + add);
      correctNum = seq[missingIndex];
      hints = [
        `Bandingkan tiap angka dengan dua kali angka sebelumnya.`,
        `Aturannya: kali 2 lalu tambah ${add}.`,
        `(${seq[3]} × 2) + ${add} = ${correctNum}.`,
      ];
      solutionSteps = [
        `Polanya: (angka sebelumnya × 2) + ${add}.`,
        `(${seq[3]} × 2) + ${add} = ${correctNum}.`,
      ];
    }

    return {
      id: makeId("pol"),
      gameId: "pola-angka",

      promptTitle: "Angka berapa yang cocok untuk kotak berkedip?",
      sequence: seq.map((v, i) => (i === missingIndex ? null : v)),
      options: buildOptions(correctNum, [-6, -3, -2, 2, 3, 6, 8]),
      correctAnswer: String(correctNum),
      hints,
      solutionSteps,
    };
  }

  function generateKotakAjaibQuestion(
    complexity: number,
    slot?: number,
  ): LogikaQuestion {
    const baseMagic = [8, 1, 6, 3, 5, 7, 4, 9, 2]; // sum = 15
    const shift = Math.max(0, complexity - 1);
    const grid = baseMagic.map((n) => n + shift);
    const magicSum = 15 + shift * 3;
    const missingIdx = slot ?? randInt(0, 8);
    const answer = grid[missingIdx];
    const rowIdx = Math.floor(missingIdx / 3);
    const rowVals = [0, 1, 2]
      .map((c) => grid[rowIdx * 3 + c])
      .filter((_, c) => rowIdx * 3 + c !== missingIdx);

    return {
      id: makeId("kot"),
      gameId: "kotak-ajaib",

      promptTitle: `Isi kotak ? agar jumlah tiap baris dan kolom sama (${magicSum})!`,
      magicGrid: grid.map((v, i) => (i === missingIdx ? null : v)),
      options: buildOptions(answer, [-3, -2, -1, 1, 2, 3]),
      correctAnswer: String(answer),
      hints: [
        `Cari dulu baris atau kolom yang ketiga angkanya sudah lengkap.`,
        `Jumlah tiap baris adalah ${magicSum}. Di baris kotak ?, dua angka lainnya adalah ${rowVals.join(" dan ")}.`,
        `${magicSum} - (${rowVals[0]} + ${rowVals[1]}) = ${answer}.`,
      ],
      solutionSteps: [
        `Jumlah ajaib tiap baris, kolom, dan diagonal adalah ${magicSum}.`,
        `Baris kotak ?: ${magicSum} - ${rowVals[0]} - ${rowVals[1]} = ${answer}.`,
      ],
    };
  }

  function generateSudokuMiniQuestion(complexity: number): LogikaQuestion {
    const isSix = complexity >= 7;
    const base4 = [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1];
    const base6 = [
      1, 2, 3, 4, 5, 6, 4, 5, 6, 1, 2, 3, 2, 3, 1, 5, 6, 4, 5, 6, 4, 2, 3, 1, 3,
      1, 2, 6, 4, 5, 6, 4, 5, 3, 1, 2,
    ];
    const size: 4 | 6 = isSix ? 6 : 4;
    const full = isSix ? base6 : base4;
    const highlightIndex = randInt(0, full.length - 1);
    const answer = full[highlightIndex];

    // Hide 3 extra cells besides highlightIndex for realistic puzzle look
    const hidden = new Set<number>([highlightIndex]);
    for (const i of shuffle(full.map((_, i) => i))
      .filter((i) => Math.floor(i / size) !== Math.floor(highlightIndex / size))
      .slice(0, isSix ? 7 : 4))
      hidden.add(i);
    const cells = full.map((v, i) => (hidden.has(i) ? null : v));

    return {
      id: makeId("sud"),
      gameId: "sudoku-mini",

      promptTitle: `Angka berapa yang cocok untuk kotak kuning (1 sampai ${size})?`,
      sudokuGrid: { size, cells, highlightIndex },
      options: isSix
        ? ["1", "2", "3", "4", "5", "6"].slice(0, 4).includes(String(answer))
          ? ["1", "2", "3", "4"]
          : shuffle([String(answer), "1", "2", "4"])
        : ["1", "2", "3", "4"],
      correctAnswer: String(answer),
      hints: [
        `Dalam satu baris dan kolom tidak boleh ada angka yang kembar.`,
        `Perhatikan angka yang sudah ada di baris ke-${Math.floor(highlightIndex / size) + 1}.`,
        `Satu-satunya angka 1-${size} yang belum muncul di baris itu adalah ${answer}.`,
      ],
      solutionSteps: [
        `Setiap baris dan kolom berisi angka 1 sampai ${size} tepat satu kali.`,
        `Angka yang hilang pada kotak kuning adalah ${answer}.`,
      ],
    };
  }

  function generateCariTandaQuestion(
    complexity: number,
    slot?: number,
  ): LogikaQuestion {
    const templates =
      complexity <= 4
        ? [
            {
              expr: "7 ? 4 = 11",
              ans: "+",
              opts: ["+", "-", "×", "÷"],
              step: "7 + 4 = 11",
            },
            {
              expr: "15 ? 6 = 9",
              ans: "-",
              opts: ["+", "-", "×", "÷"],
              step: "15 - 6 = 9",
            },
            {
              expr: "6 ? 5 = 30",
              ans: "×",
              opts: ["+", "-", "×", "÷"],
              step: "6 × 5 = 30",
            },
            {
              expr: "24 ? 4 = 6",
              ans: "÷",
              opts: ["+", "-", "×", "÷"],
              step: "24 ÷ 4 = 6",
            },
          ]
        : [
            {
              expr: "8 ? 4 ? 2 = 10",
              ans: "+ dan -",
              opts: ["+ dan -", "- dan +", "× dan -", "+ dan ×"],
              step: "8 + 4 - 2 = 10",
            },
            {
              expr: "5 ? 3 ? 2 = 17",
              ans: "× dan +",
              opts: ["× dan +", "+ dan ×", "+ dan +", "× dan -"],
              step: "(5 × 3) + 2 = 17",
            },
            {
              expr: "12 ? 3 ? 4 = 16",
              ans: "÷ dan ×",
              opts: ["÷ dan ×", "+ dan -", "× dan ÷", "- dan +"],
              step: "(12 ÷ 3) × 4 = 16",
            },
          ];
    const pick = templates[slot ?? -1] ?? pickOne(templates);

    return {
      id: makeId("tnd"),
      gameId: "cari-tanda",

      promptTitle: "Pilih tanda hitung yang membuat kalimat ini benar!",
      expressionPrompt: pick.expr,
      options: shuffle(pick.opts),
      correctAnswer: pick.ans,
      hints: [
        "Perhatikan apakah hasilnya jadi lebih besar atau lebih kecil.",
        `Coba uji tanda perkalian/pembagian lebih dulu jika ada dua tanda.`,
        `Susunan yang tepat: ${pick.step}.`,
      ],
      solutionSteps: [
        `Dengan memasukkan ${pick.ans}, hasilnya menjadi ${pick.step}.`,
      ],
    };
  }

  function generatePohonAngkaQuestion(complexity: number): LogikaQuestion {
    const op: "+" | "×" = complexity >= 6 ? "×" : "+";
    const left =
      complexity <= 4
        ? randInt(3, 15)
        : op === "×"
          ? randInt(2, 9)
          : randInt(12, 35);
    const right =
      complexity <= 4
        ? randInt(3, 15)
        : op === "×"
          ? randInt(2, 9)
          : randInt(12, 35);
    const top = op === "+" ? left + right : left * right;
    const askTop = complexity <= 3 || rng() < 0.5;
    const answer = askTop ? top : right;

    return {
      id: makeId("phn"),
      gameId: "pohon-angka",

      promptTitle: `Lengkapi angka yang hilang pada pohon (${op === "+" ? "penjumlahan" : "perkalian"})!`,
      pohon: {
        top: askTop ? null : top,
        left,
        right: askTop ? right : null,
        op,
      },
      options: buildOptions(answer, [-5, -2, -1, 1, 2, 5]),
      correctAnswer: String(answer),
      hints: [
        `Angka di puncak adalah hasil ${op === "+" ? "penjumlahan" : "perkalian"} dua angka di bawahnya.`,
        askTop
          ? `Hitung ${left} ${op} ${right}.`
          : `Cari angka yang jika di-${op === "+" ? "tambah" : "kali"} dengan ${left} menjadi ${top}.`,
        `Jawabannya adalah ${answer}.`,
      ],
      solutionSteps: [
        `${left} ${op} ${right} = ${top}, jadi bagian yang hilang adalah ${answer}.`,
      ],
    };
  }

  function generateTekaTekiCeritaQuestion(): LogikaQuestion {
    const stories = [
      () => {
        const adik = randInt(5, 9);
        const diff = randInt(3, 6);
        const total = adik + (adik + diff);
        return {
          body: `Umur Robot Adi ${diff} tahun lebih tua dari adiknya. Jika umur adiknya ${adik} tahun, berapa jumlah umur mereka berdua?`,
          ans: total,
          hints: [
            `Cari tahu dulu umur Robot Adi.`,
            `Umur Robot Adi = ${adik} + ${diff} = ${adik + diff} tahun.`,
            `Jumlah umur keduanya = ${adik} + ${adik + diff} = ${total}.`,
          ] as [string, string, string],
          steps: [
            `Umur Robot Adi = ${adik} + ${diff} = ${adik + diff}.`,
            `Total = ${adik} + ${adik + diff} = ${total}.`,
          ],
        };
      },
      () => {
        const box = randInt(3, 6);
        const perBox = randInt(4, 8);
        const extra = randInt(2, 5);
        const total = box * perBox + extra;
        return {
          body: `Neo membawa ${box} kotak berisi ${perBox} baterai per kotak, ditambah ${extra} baterai di saku. Berapa total baterai Neo?`,
          ans: total,
          hints: [
            `Hitung dulu baterai di dalam ${box} kotak.`,
            `${box} × ${perBox} = ${box * perBox} baterai.`,
            `Tambahkan dengan ${extra} di saku: ${box * perBox} + ${extra} = ${total}.`,
          ] as [string, string, string],
          steps: [
            `Di kotak: ${box} × ${perBox} = ${box * perBox}.`,
            `Total: ${box * perBox} + ${extra} = ${total}.`,
          ],
        };
      },
    ];

    const chosen = pickOne(stories)();
    return {
      id: makeId("crt"),
      gameId: "teka-teki-cerita",

      promptTitle: "Pecahkan teka-teki cerita Neo!",
      storyBody: chosen.body,
      options: buildOptions(chosen.ans, [-4, -2, -1, 2, 3, 5]),
      correctAnswer: String(chosen.ans),
      hints: chosen.hints,
      solutionSteps: chosen.steps,
    };
  }

  function generateBenarBohongQuestion(complexity: number): LogikaQuestion {
    const isTrue = rng() < 0.5;
    const a = complexity <= 4 ? randInt(4, 15) : randInt(6, 12);
    const b = complexity <= 4 ? randInt(3, 12) : randInt(4, 9);
    const op = complexity <= 4 ? "+" : "×";
    const trueVal = op === "+" ? a + b : a * b;
    const shownVal = isTrue ? trueVal : trueVal + pickOne([-3, -2, 2, 4]);

    return {
      id: makeId("bhg"),
      gameId: "benar-bohong",

      promptTitle: "Menurutmu, apakah ucapan Neo ini Benar atau Bohong?",
      expressionPrompt: `Neo berkata: "${a} ${op} ${b} = ${shownVal}"`,
      options: ["Benar", "Bohong"],
      correctAnswer: isTrue ? "Benar" : "Bohong",
      hints: [
        `Hitung dulu berapa hasil sebenarnya dari ${a} ${op} ${b}.`,
        `Hasil sebenarnya adalah ${trueVal}.`,
        isTrue
          ? `Karena ${trueVal} sama dengan ${shownVal}, jawabannya Benar.`
          : `Karena ${trueVal} berbeda dengan ${shownVal}, jawabannya Bohong.`,
      ],
      solutionSteps: [
        `${a} ${op} ${b} sebenarnya sama dengan ${trueVal}.`,
        `Pernyataan "${shownVal}" adalah ${isTrue ? "Benar" : "Bohong"}.`,
      ],
    };
  }

  function generateTarget24Question(slot?: number): LogikaQuestion {
    const bank = [
      {
        nums: "3, 3, 4, 2",
        correct: "(3 + 3) × (4 × 1) -> ganti: (3 + 3) × 4",
        exprCorrect: "(3 + 3) × (4 ÷ 1)",
        fake: ["(3 × 4) + 3 + 1", "(4 + 1) × 3 + 3", "3 × 3 × 1 + 4"],
        cleanNums: "3, 3, 4, 1",
        step: "3 + 3 = 6, lalu 6 × 4 × 1 = 24.",
      },
      {
        nums: "6, 4, 2, 2",
        exprCorrect: "6 × 4 × (2 ÷ 2)",
        fake: ["6 + 4 + 2 + 2", "(6 × 2) + (4 × 2)", "(6 - 2) × 4 + 2"],
        cleanNums: "6, 4, 2, 2",
        step: "2 ÷ 2 = 1, lalu 6 × 4 × 1 = 24.",
      },
      {
        nums: "8, 3, 5, 5",
        exprCorrect: "8 × 3 × (5 ÷ 5)",
        fake: ["(8 + 3) × (5 ÷ 5)", "8 × 5 - 3 × 5", "(5 + 5) × 3 - 8"],
        cleanNums: "8, 3, 5, 5",
        step: "5 ÷ 5 = 1, lalu 8 × 3 × 1 = 24.",
      },
      {
        nums: "9, 3, 2, 2",
        exprCorrect: "(9 - 3) × (2 + 2)",
        fake: ["9 + 3 + 2 × 2", "(9 + 2) × 2 + 3", "9 × 2 + 3 + 2"],
        cleanNums: "9, 3, 2, 2",
        step: "9 - 3 = 6 dan 2 + 2 = 4, lalu 6 × 4 = 24.",
      },
    ];
    const item = bank[slot ?? -1] ?? pickOne(bank);

    return {
      id: makeId("t24"),
      gameId: "target-24",

      promptTitle: `Pilih cara hitung dari angka (${item.cleanNums}) yang hasilnya tepat 24!`,
      expressionPrompt: `Angka: ${item.cleanNums}  ->  Target = 24`,
      options: shuffle([item.exprCorrect, ...item.fake]),
      correctAnswer: item.exprCorrect,
      hints: [
        "Cari pasangan angka yang bisa menjadi 24, seperti 6 × 4 atau 8 × 3.",
        `Langkah awal: ${item.step.split(",")[0]}.`,
        `Pilihan yang tepat adalah ${item.exprCorrect}.`,
      ],
      solutionSteps: [item.step],
    };
  }

  function generateHitungKubusQuestion(complexity: number): LogikaQuestion {
    // Height map for 2x2 (Lv 1-4) or 3x3 (Lv 5-10)
    const size = complexity <= 4 ? 2 : 3;
    const heights: number[][] = [];
    let total = 0;
    for (let r = 0; r < size; r++) {
      const row: number[] = [];
      for (let c = 0; c < size; c++) {
        // Keep front rows <= back rows so every stack is clearly visible
        const maxH = r === 0 ? (complexity <= 4 ? 2 : 3) : r === 1 ? 2 : 1;
        const h = randInt(1, maxH);
        row.push(h);
        total += h;
      }
      heights.push(row);
    }

    return {
      id: makeId("kub"),
      gameId: "hitung-kubus",

      promptTitle: "Ada berapa total kubus pada tumpukan ini?",
      cubeHeights: heights,
      options: buildOptions(total, [-3, -2, -1, 1, 2, 3]),
      correctAnswer: String(total),
      hints: [
        "Hitung jumlah kubus di setiap kolom tumpukan dari belakang ke depan.",
        `Baris paling belakang memiliki ${heights[0].reduce((a, b) => a + b, 0)} kubus.`,
        `Jika semua kolom dijumlahkan, totalnya ${total} kubus.`,
      ],
      solutionSteps: heights.map(
        (row, idx) =>
          `Baris ke-${idx + 1}: ${row.join(" + ")} = ${row.reduce((a, b) => a + b, 0)} kubus.`,
      ),
    };
  }

  function generateLogikaBatch(
    gameId: LogikaGameId,
    complexity: number,
    count: number,
    slot?: number,
  ): LogikaQuestion[] {
    const list: LogikaQuestion[] = [];
    for (let i = 0; i < count; i++) {
      switch (gameId) {
        case "timbangan-ajaib":
          list.push(generateTimbanganQuestion(complexity));
          break;
        case "pola-angka":
          list.push(generatePolaLogikaQuestion(complexity));
          break;
        case "kotak-ajaib":
          list.push(generateKotakAjaibQuestion(complexity, slot));
          break;
        case "sudoku-mini":
          list.push(generateSudokuMiniQuestion(complexity));
          break;
        case "cari-tanda":
          list.push(generateCariTandaQuestion(complexity, slot));
          break;
        case "pohon-angka":
          list.push(generatePohonAngkaQuestion(complexity));
          break;
        case "teka-teki-cerita":
          list.push(generateTekaTekiCeritaQuestion());
          break;
        case "benar-bohong":
          list.push(generateBenarBohongQuestion(complexity));
          break;
        case "target-24":
          list.push(generateTarget24Question(slot));
          break;
        case "hitung-kubus":
          list.push(generateHitungKubusQuestion(complexity));
          break;
      }
    }
    return list;
  }

  return generateLogikaBatch;
}
