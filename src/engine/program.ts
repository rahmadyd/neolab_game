import { topics, type Topic, type Config } from "./config";
import { randInt, shuffle, pickOne, type RngFn } from "./generators/rng";
export type Program = { topic: Topic; code: string; steps: string[] };

// Only render Python. Compute each result and trace from the same generated values.
export function programSource(rng: RngFn, c: Config) {
  const int = (a: number, b: number) => randInt(a, b, rng);
  const medium = c.difficulty === "Medium",
    missing = c.format === "Hilang";
  let bag: Topic[] = [];
  const operators = ["+", "-", "*", "//", "%"] as const;
  type Operator = (typeof operators)[number];
  const cycles = new Map<Topic, Operator[]>();
  const previous = new Map<Topic, Operator>();
  const used = new Set<string>();
  function nextOperator(topic: Topic) {
    let cycle = cycles.get(topic);
    if (!cycle?.length) {
      cycle = shuffle([...operators], rng);
      const end = cycle.length - 1;
      if (cycle[end] === previous.get(topic))
        [cycle[0], cycle[end]] = [cycle[end], cycle[0]];
      cycles.set(topic, cycle);
    }
    const op = cycle.pop() ?? "+";
    previous.set(topic, op);
    return op;
  }
  return () => {
    if (!bag.length)
      bag = shuffle(
        topics.filter((t) => t !== "Campuran"),
        rng,
      );
    const topic = c.topic === "Campuran" ? (bag.pop() ?? "Variabel") : c.topic;
    const a = int(2, 15),
      b = int(2, 7),
      k = int(2, 5);
    const steps: string[] = [];
    let code = "",
      result: number | string = 0,
      slot = "",
      choices: string[] = [];
    function blank(text: string) {
      slot = text;
      return missing ? "___" : text;
    }
    const op = nextOperator(topic);
    // Pick operands whose five possible answers differ, including quotient and remainder.
    const y = b;
    let x = y * int(3, 6) + int(1, Math.min(2, y - 1));
    if (used.size >= 100) used.clear();
    for (let i = 0; i < 100 && used.has([topic, op, x, y].join(":")); i++)
      x += y;
    used.add([topic, op, x, y].join(":"));
    const expressions: Record<Operator, number> = {
      "+": x + y,
      "-": x - y,
      "*": x * y,
      "//": Math.floor(x / y),
      "%": x % y,
    };
    const value = expressions[op];
    const calculation = `${x} ${op} ${y} = ${value}`;
    function operation(assignment = false) {
      const tokens = operators.map((o) => o + (assignment ? "=" : ""));
      const correct = op + (assignment ? "=" : "");
      choices = [
        correct,
        ...shuffle(
          tokens.filter((t) => t !== correct),
          rng,
        ).slice(0, 3),
      ];
      return blank(correct);
    }
    switch (topic) {
      case "Variabel": {
        const swap = medium && int(0, 1) === 1;
        const init = swap
          ? `x, y = ${y}, ${x}\nx, y = y, x`
          : `x = ${x}\ny = ${y}`;
        code = `${init}\nx ${operation(true)} y${medium && !swap ? "\ny = x\nx = 0\nprint(y)" : "\nprint(x)"}`;
        result = value;
        if (swap) steps.push("Tukar kedua nilai x dan y.");
        steps.push(`x = ${x}, y = ${y}`, calculation);
        if (medium && !swap)
          steps.push("y menyimpan nilai x sebelum x diubah menjadi nol.");

        break;
      }
      case "Operator": {
        const expression = `x ${operation()} y`;
        const multiply = medium && int(0, 1) === 1;
        const suffix = medium ? (multiply ? " * " : " + ") + k : "";
        result = !medium ? value : multiply ? value * k : value + k;
        code = `x = ${x}\ny = ${y}\nprint(${medium ? "(" + expression + ")" : expression}${suffix})`;
        steps.push(
          `x = ${x}, y = ${y}`,
          op === "//"
            ? "Pembagian bulat " + calculation
            : op === "%"
              ? "Sisa pembagian " + calculation
              : calculation,
        );
        if (medium)
          steps.push(
            `Setelah menghitung isi kurung, ${value}${suffix} = ${result}.`,
          );
        break;
      }
      case "Percabangan": {
        const test = {
          "+": "x > y",
          "-": "x < y",
          "*": "x == y",
          "//": "x % 2 == 0",
          "%": "x != y",
        }[op];
        const left = int(0, 1) ? a : b;
        const yes =
          test === "x > y"
            ? left > b
            : test === "x < y"
              ? left < b
              : test === "x == y"
                ? left === b
                : test === "x != y"
                  ? left !== b
                  : left % 2 === 0;
        const second = medium && !yes && left > b;
        const other = value + int(1, 4);
        const fallback = other + 1;
        const branch = yes ? "if" : second ? "elif" : "else";
        const key = medium && int(0, 1) ? "elif" : int(0, 1) ? "else" : "if";
        const keyword = (word: string) => (word === key ? blank(word) : word);
        choices =
          key === "elif"
            ? ["elif", "else", "def", "for"]
            : ["if", "elif", "else", "for"];
        code = `x, y = ${left}, ${b}\n${keyword("if")} ${test}:\n    hasil = ${value}${medium ? `\n${keyword("elif")} x > y:\n    hasil = ${other}` : ""}\n${keyword("else")}:\n    hasil = ${fallback}\nprint(hasil)`;
        result = yes ? value : second ? other : fallback;
        steps.push(
          `x = ${left}, y = ${b}`,
          `${test} bernilai ${yes ? "True" : "False"}.`,
        );
        if (medium && !yes)
          steps.push(`x > y bernilai ${second ? "True" : "False"}.`);
        steps.push(`Cabang ${branch} menetapkan hasil = ${result}.`);

        break;
      }
      case "Perulangan": {
        const useWhile = int(0, 1) === 1;
        const start = op === "-" ? k * y + a : op === "*" ? int(1, 3) : x;
        const factor = op === "*" ? 2 : y;
        const loop = useWhile
          ? `i = ${k}\n${blank("while")} i > 0:`
          : `${blank("for")} i in range(1, ${k + 1}):`;
        choices = ["for", "while", "def", "elif"];
        code = `x = ${start}\n${loop}\n    ${medium ? "if i % 2 == 1:\n        " : ""}x ${op}= ${op === "%" ? "i + 1" : factor}${useWhile ? "\n    i -= 1" : ""}\nprint(x)`;
        let n = start;
        steps.push("Mulai dengan x = " + start);
        for (let j = 1; j <= k; j++) {
          const i = useWhile ? k + 1 - j : j;
          if (medium && i % 2 === 0) {
            steps.push(`i = ${i} genap, lewati.`);
            continue;
          }
          const old = n;
          n =
            op === "+"
              ? n + factor
              : op === "-"
                ? n - factor
                : op === "*"
                  ? n * factor
                  : op === "//"
                    ? Math.floor(n / factor)
                    : n % (i + 1);
          steps.push(
            `i = ${i} → ${old} ${op} ${op === "%" ? i + 1 : factor} = ${n}`,
          );
        }
        result = n;

        break;
      }
      case "Logika Boolean": {
        const bool = (v: boolean) => (v ? "True" : "False");
        const rules = {
          "+": ["x > " + b, a > b],
          "-": ["x < " + b, a < b],
          "*": ["x == " + b, a === b],
          "//": ["x != " + b, a !== b],
          "%": ["x % 3 == 0", a % 3 === 0],
        } as const;
        const [condition, p] = rules[op];
        const q = a % 2 === 0;
        const and = int(0, 1) === 1;
        const left = medium ? !p : p;
        const truth = and ? left && q : left || q;
        const pair = c.format === "Pilihan";
        const flip = missing && int(0, 1) === 1;
        code = `x = ${a}\np = ${condition}\nq = x % 2 == 0\nr = ${medium ? "(not p)" : "p"} ${and ? "and" : "or"} q\nprint(${blank(flip ? "not r" : "r")}${pair ? ", p" : ""})`;
        result = bool(flip ? !truth : truth) + (pair ? " " + bool(p) : "");
        choices = missing
          ? ["r", "not r", "1", "0"]
          : pair
            ? ["True True", "True False", "False True", "False False"]
            : ["True", "False"];
        steps.push(
          `p = ${bool(p)} karena x = ${a}.`,
          `q = ${bool(q)} karena x ${q ? "genap" : "ganjil"}.`,
          `${bool(left)} ${and ? "and" : "or"} ${bool(q)} menghasilkan ${bool(truth)}.`,
        );
        if (flip) steps.push("not membalik nilai r.");
        break;
      }
      case "Array": {
        const values = shuffle([a, a + b, a + b + k, a + b + k + 1], rng);
        const data = [...values];
        const index = int(0, 3);
        const action = {
          "+": "data.reverse()",
          "-": "data.sort()",
          "*": "data.sort(reverse=True)",
          "//": "data[0], data[3] = data[3], data[0]",
          "%": "data.append(data.pop(0))",
        }[op];
        if (op === "+") data.reverse();
        else if (op === "-") data.sort((x, y) => x - y);
        else if (op === "*") data.sort((x, y) => y - x);
        else if (op === "//") [data[0], data[3]] = [data[3], data[0]];
        else data.push(...data.splice(0, 1));
        if (medium) data.splice(0, 4, ...data.slice(1), data[0]);
        const negative = int(0, 1) === 1;
        const indices = negative
          ? ["-4", "-3", "-2", "-1"]
          : ["0", "1", "2", "3"];
        code = `data = [${values.join(", ")}]\n${action}${medium ? "\ndata = data[1:] + data[:1]" : ""}\nprint(data[${blank(indices[index])}])`;
        result = data[index];
        choices = indices;
        steps.push(
          {
            "+": "Balik urutan elemen.",
            "-": "Urutkan dari kecil ke besar.",
            "*": "Urutkan dari besar ke kecil.",
            "//": "Tukar elemen pertama dan terakhir.",
            "%": "Pindahkan elemen pertama ke akhir.",
          }[op],
        );
        if (medium)
          steps.push(
            "Geser satu posisi ke kiri, dengan elemen pertama di akhir.",
          );
        steps.push(
          `data menjadi [${data.join(", ")}].`,
          `Indeks ${indices[index]} mengambil ${result}.`,
        );

        break;
      }
      case "Fungsi": {
        const call = medium ? `hitung(${x}, ${y})` : `hitung(${x})`;
        code = `def hitung(n${medium ? ", m" : ""}):\n    return n ${operation()} ${medium ? "m" : y}\n${medium ? `hasil = ${call}\nprint(hasil * ${k})` : `print(${call})`}`;
        result = medium ? value * k : value;
        steps.push(
          `Parameter n menerima ${x}` +
            (medium ? ` dan m menerima ${y}.` : "."),
          `Fungsi mengembalikan ${calculation}.`,
        );
        if (medium)
          steps.push(`Kalikan nilai kembali dengan ${k} → ${result}.`);

        break;
      }
      case "String": {
        const word = pickOne(
          [
            "kuda",
            "apel",
            "roti",
            "biru",
            "sapi",
            "meja",
            "batu",
            "kain",
            "laut",
            "pita",
            "sore",
            "ikan",
          ],
          rng,
        );
        const index = int(0, 3);

        const transforms = {
          "+": ["teks", word, "Baca teks sesuai urutan."],
          "-": [
            "teks[::-1]",
            [...word].reverse().join(""),
            "Balik urutan huruf.",
          ],
          "*": [
            "teks.upper()",
            word.toUpperCase(),
            "Ubah semua huruf menjadi kapital.",
          ],
          "//": [
            "teks.capitalize()",
            word[0].toUpperCase() + word.slice(1),
            "Kapitalisasi huruf pertama.",
          ],
          "%": [
            "teks[1:] + teks[:1]",
            word.slice(1) + word[0],
            "Geser huruf pertama ke akhir.",
          ],
        } as const;
        const [expr, converted, description] = transforms[op];
        const text = medium
          ? converted.slice(2) + converted.slice(0, 2)
          : converted;
        code = `teks = "${word}"${expr === "teks" ? "" : "\nteks = " + expr}${medium ? "\nteks = teks[2:] + teks[:2]" : ""}\nprint(teks[${blank(String(index))}])`;
        result = text[index];
        choices = missing ? ["0", "1", "2", "3"] : text.split("");
        steps.push(description + " Hasilnya " + converted + ".");
        if (medium)
          steps.push(
            "Tukar dua huruf awal dengan dua huruf akhir menjadi " + text + ".",
          );
        steps.push(`Indeks ${index} mengambil huruf ${result}.`);
        break;
      }
      case "Debugging": {
        result = medium ? value * 2 : value;
        code = `x = ${x}\nx ${operation(true)} ${y}${medium ? "\nx *= 2" : ""}\nprint(x)`;
        if (!missing) code += "  # Klaim: " + (result + int(1, 4));
        steps.push("Nilai awal x = " + x, calculation);
        if (medium) steps.push("Gandakan hasil menjadi " + result);

        break;
      }
    }
    const answer = missing ? slot : String(result);
    const prompt = missing
      ? "Lengkapi ___ agar hasilnya " + result
      : topic === "Debugging"
        ? "Klaim di komentar salah. Apa keluaran yang benar?"
        : "Apa keluaran kode ini?";
    steps.push("print menampilkan " + result);
    if (!missing && typeof result === "number") choices = [];
    const base = /^\d+$/.test(answer)
      ? Math.max(0, Number(answer) - int(0, 3))
      : 0;
    const options = choices.length
      ? shuffle(choices, rng)
      : missing || c.format === "Pilihan"
        ? shuffle(
            [0, 1, 2, 3].map((i) => String(base + i)),
            rng,
          )
        : undefined;
    return {
      prompt,
      answer,
      options,
      detail: steps.join("\n"),
      program: { topic, code, steps },
    };
  };
}
