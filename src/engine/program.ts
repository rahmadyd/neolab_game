import { topics, type Topic, type Config } from "./config";
import { randInt, shuffle, pickOne, type RngFn } from "./generators/rng";
export type Program = { topic: Topic; code: string; steps: string[] };

// Only render Python. Compute each result and trace from the same generated values.
export function programSource(rng: RngFn, c: Config) {
  const int = (a: number, b: number) => randInt(a, b, rng);
  const medium = c.difficulty === "Medium",
    missing = c.format === "Hilang";
  let bag: Topic[] = [];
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
    switch (topic) {
      case "Variabel": {
        if (medium) {
          result = b + k;
          code =
            "x, y = " +
            a +
            ", " +
            b +
            "\nx, y = y, x\nx += " +
            blank(String(k)) +
            "\nprint(x)";
          steps.push(
            "x = " + a + ", y = " + b,
            "Setelah ditukar, x = " + b + " dan y = " + a,
            "x = " + b + " + " + k + " = " + result,
          );
        } else {
          result = a + b;
          code = "x = " + a + "\nx += " + blank(String(b)) + "\nprint(x)";
          steps.push(
            "Nilai awal x = " + a,
            "Tambahkan " + b + " ke x sehingga x = " + result,
          );
        }
        break;
      }
      case "Operator": {
        const mod = medium && !missing;
        result = mod ? (a * b) % k : a + b * (medium ? k : 1);
        code =
          "x = " +
          a +
          "\ny = " +
          b +
          "\nprint(" +
          (mod
            ? "(x * y) % " + k
            : "x + " + blank("y") + (medium ? " * " + k : "")) +
          ")";
        if (mod)
          steps.push(
            "x × y = " + a * b,
            "Sisa pembagian " + a * b + " dengan " + k + " adalah " + result,
          );
        else {
          choices = ["y", "(y + 1)", "(y + 2)", "(y + 3)"];
          steps.push(
            "x = " + a + ", y = " + b,
            medium
              ? "Kalikan y dengan " + k + " dahulu sehingga hasilnya " + b * k
              : "Ambil nilai y.",
            "Jumlah akhirnya " + result,
          );
        }
        break;
      }
      case "Percabangan": {
        const even = a % 2 === 0;
        const cond = medium ? even : a > b;
        result = cond ? a + b : medium && a > b ? a - b : b;
        code =
          "x = " +
          a +
          "\n" +
          blank("if") +
          " " +
          (medium ? "x % 2 == 0" : "x > " + b) +
          ":\n    x += " +
          b +
          (medium ? "\nelif x > " + b + ":\n    x -= " + b : "") +
          "\nelse:\n    x = " +
          b +
          "\nprint(x)";
        choices = ["if", "else", "elif", "for"];
        steps.push(
          "x = " + a,
          (medium ? "Apakah x genap?" : "Apakah x lebih dari " + b + "?") +
            (cond ? " Ya." : " Tidak."),
          cond
            ? "Cabang if menambah " + b
            : medium && a > b
              ? "Cabang elif mengurangi " + b
              : "Cabang else menetapkan x = " + b,
        );
        break;
      }
      case "Perulangan": {
        let x = a;
        const useWhile = int(0, 1) === 1;
        code =
          "x = " +
          a +
          "\n" +
          (useWhile
            ? "i = 0\n" + blank("while") + " i < " + k + ":"
            : blank("for") + " i in range(" + k + "):") +
          "\n    " +
          (medium ? "if i % 2 == 0:\n        " : "") +
          "x += " +
          b +
          (useWhile ? "\n    i += 1" : "") +
          "\nprint(x)";
        choices = ["for", "while", "def", useWhile ? "elif" : "if"];
        steps.push("Mulai dengan x = " + a);
        for (let i = 0; i < k; i++) {
          const add = !medium || i % 2 === 0;
          if (add) x += b;
          steps.push(
            "i = " +
              i +
              (add ? ", tambah " + b : ", lewati karena ganjil") +
              " → x = " +
              x,
          );
        }
        result = x;
        break;
      }
      case "Logika Boolean": {
        const p = a > b,
          q = a % 2 === 0,
          and = int(0, 1) === 1;
        const left = medium ? !p : p;
        const truth = and ? left && q : left || q;
        const bool = (v: boolean) => (v ? "True" : "False");
        const pair = c.format === "Pilihan";
        code =
          "x = " +
          a +
          "\np = x > " +
          b +
          "\nq = x % 2 == 0\nr = " +
          (medium ? "(not p) " : "p ") +
          (and ? "and" : "or") +
          " q\nprint(" +
          blank("r") +
          (pair ? ", p" : "") +
          ")";
        result = bool(truth) + (pair ? " " + bool(p) : "");
        choices = missing
          ? ["r", "not r", "1", "0"]
          : pair
            ? ["True True", "True False", "False True", "False False"]
            : ["True", "False"];
        steps.push(
          "p = " + bool(p) + " karena x = " + a,
          "q = " + bool(q) + (q ? " karena x genap" : " karena x ganjil"),
          (medium ? "not p = " + bool(left) + ". " : "") +
            (and
              ? "and memerlukan dua nilai True."
              : "or memerlukan setidaknya satu True.") +
            " r = " +
            bool(truth),
        );
        break;
      }
      case "Array": {
        const values = shuffle([a, a + b, a + b + k, a + b + k + 1], rng),
          index = int(0, 3);
        code =
          "data = [" +
          values.join(", ") +
          "]\n" +
          (medium ? "data[" + index + "] += " + b + "\n" : "") +
          "print(data[" +
          blank(String(index)) +
          "])";
        result = values[index] + (medium ? b : 0);
        choices = ["0", "1", "2", "3"];
        steps.push(
          "Indeks pertama adalah 0.",
          "data[" + index + "] bernilai " + values[index],
        );
        if (medium)
          steps.push("Tambah " + b + " sehingga elemen ini menjadi " + result);
        break;
      }
      case "Fungsi": {
        code =
          "def hitung(x):\n    " +
          blank("return") +
          " x + " +
          b +
          "\nprint(" +
          (medium ? "hitung(hitung(" + a + "))" : "hitung(" + a + ")") +
          ")";
        result = a + b * (medium ? 2 : 1);
        choices = ["return", "print", "def", "else"];
        steps.push(
          "Parameter x menerima " + a,
          "Pemanggilan pertama mengembalikan " + (a + b),
        );
        if (medium)
          steps.push(
            "Pemanggilan kedua memakai " +
              (a + b) +
              " sehingga hasilnya " +
              result,
          );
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
        const text = medium ? word.toUpperCase() : word;
        code =
          'teks = "' +
          word +
          '"\n' +
          (medium ? "teks = teks.upper()\n" : "") +
          "print(teks[" +
          blank(String(index)) +
          "])";
        result = text[index];
        choices = missing ? ["0", "1", "2", "3"] : text.split("");
        steps.push("teks berisi " + word);
        if (medium) steps.push("upper() mengubah teks menjadi " + text);
        steps.push(
          "Hitung dari indeks 0. Huruf pada indeks " +
            index +
            " adalah " +
            result,
        );
        break;
      }
      case "Debugging": {
        result = a * b + (medium ? k : 0);
        code =
          "x = " +
          a +
          "\nx " +
          blank("*=") +
          " " +
          b +
          (medium ? "\nx += " + k : "") +
          "\nprint(x)";
        if (missing) {
          choices = ["*=", "-=", "//=", "%="];
        } else code += "  # Klaim: " + (result + int(1, 4));
        steps.push(
          "x diawali dengan " + a,
          "*= berarti kalikan dengan " + b + ", sehingga x = " + a * b,
        );
        if (medium) steps.push("Tambah " + k + " sehingga x = " + result);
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
