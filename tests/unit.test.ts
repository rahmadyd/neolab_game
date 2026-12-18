import { test, expect, vi } from "vitest";
import { defaults } from "../src/engine/config";
import { batch, check } from "../src/engine/generator";
import { LOGIKA_GAMES } from "../src/worlds/catalog";
import {
  startSession,
  resetSession,
  prepare,
  submit,
  finish,
  review,
  restartSession,
  useSession,
  tick,
  pause,
  resume,
} from "../src/lib/session";
import { hydrate, useSettings } from "../src/lib/settings";
const config = { ...defaults("perkalian"), tables: [12] };
test("table order, answers and cycles", () => {
  const list = batch(config, "abc")();
  list.forEach((q, i) => {
    expect(q.prompt).toBe("12 × " + (i + 1));
    expect(+q.answer).toBe(12 * (i + 1));
  });
  const c = { ...config, random: true, count: 30 };
  const mix = batch(c, "abc")();
  expect(mix).toEqual(batch(c, "abc")());
  for (const i of [0, 10, 20]) {
    expect(new Set(mix.slice(i, i + 10).map((q) => q.prompt)).size).toBe(10);
    if (i) expect(mix[i].prompt).not.toBe(mix[i - 1].prompt);
  }
  expect(() => batch({ ...config, tables: [] }, "x")).toThrow();
  expect(() => batch({ ...config, max: 0 }, "x")).toThrow();
  expect(
    check({ answer: "1/2", prompt: "", simple: false, detail: "" }, "2/4"),
  ).toBe(true);
});
test("logic options", () => {
  for (const g of LOGIKA_GAMES)
    for (const complexity of [2, 5, 8]) {
      for (const q of batch({ ...defaults(g.id), complexity }, "seed")()) {
        expect(q.options).toContain(q.answer);
        expect(new Set(q.options).size).toBe(q.options?.length);
      }
    }
});
test("session guard and reset", () => {
  const get = useSession.getState;
  resetSession();
  const id = startSession({ ...config, seconds: 30 })!;
  expect(startSession(config)).toBeUndefined();
  prepare(id);
  const q = get().queue[0];
  expect(submit(id, q, "12")).toBe(true);
  expect(submit(id, q, "12")).toBeUndefined();
  pause(id);
  expect(tick(id, Infinity)).toBe(false);
  resume(id);
  finish(id);
  finish(id);
  review(id);
  const next = restartSession(id)!;
  prepare(next);
  expect(get().attempts).toHaveLength(0);
  expect(get().index).toBe(0);
  expect(tick(id, Infinity)).toBe(false);
  expect(get().status).toBe("playing");
  tick(next, get().since + 30000);
  expect(get().status).toBe("completed");
  resetSession();
  expect(get().status).toBe("idle");
});
test("legacy migration, invalid data and restricted storage", () => {
  const map = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => map.get(k),
    setItem: (k: string, v: string) => map.set(k, v),
  });
  map.set("neolab-settings-v3", "{");
  map.set(
    "neolab-v2-storage",
    JSON.stringify({
      state: {
        activeProfileId: "x",
        profiles: {
          x: { settings: { theme: "dark", musicEnabled: "no", coins: 20 } },
        },
      },
    }),
  );
  hydrate();
  expect(useSettings.getState().settings.theme).toBe("dark");
  expect(map.get("neolab-settings-v3")).not.toContain("coins");
  map.clear();
  hydrate();
  expect(useSettings.getState().settings.theme).toBe("light");
  vi.stubGlobal("localStorage", undefined);
  hydrate();
  expect(useSettings.getState().hydrated).toBe(true);
  vi.unstubAllGlobals();
});
test("arithmetic across mixed table sets and finite puzzles", () => {
  const rows = batch(
    { ...config, tables: [7, 8, 12], random: true, count: 30 },
    "multiple",
  )();
  expect(new Set(rows.map((q) => q.prompt)).size).toBe(30);
  for (const q of rows) {
    const [a, b] = q.prompt.split(" × ").map(Number);
    expect([7, 8, 12]).toContain(a);
    expect(a * b).toBe(+q.answer);
  }
  for (const id of ["target-24", "cari-tanda"] as const) {
    const qs = batch(defaults(id), "fixed")();
    expect(
      new Set(qs.slice(0, 4).map((q) => q.logic?.expressionPrompt)).size,
    ).toBe(4);
  }
});
test("deadline rejects late answers, pause excludes idle time", () => {
  resetSession();
  const id = startSession({ ...config, seconds: 1 })!;
  prepare(id);
  const get = useSession.getState;
  pause(id);
  const time = get().elapsed;
  expect(tick(id, 1e10)).toBe(false);
  expect(get().elapsed).toBe(time);
  resume(id);
  const spy = vi.spyOn(performance, "now").mockReturnValue(get().since + 1000);
  expect(submit(id, get().queue[0], "12")).toBeUndefined();
  expect(get().attempts).toHaveLength(0);
  expect(get().status).toBe("completed");
  spy.mockRestore();
});

test("custom starts preserve the requested pair and then shuffle", () => {
  for (const [game, a, b, expected] of [
    ["perkalian", 31, 0, 0],
    ["perkalian", 43, 3, 129],
    ["penjumlahan", 43, 3, 46],
    ["pengurangan", 3, 43, -40],
    ["pembagian", 42, 3, 14],
    ["pangkat", 3, 3, 27],
  ] as const) {
    const qs = batch(
      { ...defaults(game), firstPair: [a, b], random: true },
      "custom",
    )();
    expect(qs[0].answer).toBe(String(expected));
    expect(qs[1].prompt).not.toBe(qs[0].prompt);
  }
});

import { topics } from "../src/engine/config";
test("Python topics, difficulty, choices and fill-in questions", () => {
  for (const topic of topics)
    for (const difficulty of ["Easy", "Medium"] as const)
      for (const format of ["Isian", "Pilihan", "Hilang"] as const) {
        const questions = batch(
          { ...defaults("pemrograman"), topic, difficulty, format },
          "python",
        )();
        if (topic === "Campuran")
          expect(
            new Set(questions.slice(0, 9).map((q) => q.program?.topic)).size,
          ).toBe(9);
        for (const q of questions) {
          expect(q.program?.code.includes("___")).toBe(format === "Hilang");
          if (topic !== "Campuran") expect(q.program?.topic).toBe(topic);
          expect(q.program?.steps.length).toBeGreaterThan(1);
          if (format !== "Isian") expect(new Set(q.options).size).toBe(4);
          if (q.options) expect(q.options).toContain(q.answer);
          else expect(q.answer).toMatch(/^\d+$/);
        }
      }
});

test("Operator shuffles five distinct operations per cycle, including across batches", () => {
  for (const difficulty of ["Easy", "Medium"] as const)
    for (const format of ["Isian", "Pilihan", "Hilang"] as const) {
      const next = batch(
        {
          ...defaults("pemrograman"),
          topic: "Operator",
          difficulty,
          format,
          count: 0,
        },
        "operator",
      );
      const qs = [...next(), ...next()];
      const ops = qs.map((q) => {
        const code = q.program?.code.replace("___", q.answer) ?? "";
        const [, x, y, op, extra, k] =
          code.match(
            /^x = (\d+)\ny = (\d+)\nprint\(\(?x (\S+) y\)?(?: ([+*]) (\d+))?\)$/,
          ) ?? [];
        const values: Record<string, number> = {
          "+": +x + +y,
          "-": +x - +y,
          "*": +x * +y,
          "//": Math.floor(+x / +y),
          "%": +x % +y,
        };
        const n = values[op];
        const answer =
          extra === "*" ? n * Number(k) : extra === "+" ? n + Number(k) : n;
        expect(
          format === "Hilang" ? q.prompt.split(" ").at(-1) : q.answer,
        ).toBe(String(answer));
        expect(new Set(Object.values(values)).size).toBe(5);
        return op;
      });
      for (let i = 0; i < ops.length; i += 5) {
        expect(new Set(ops.slice(i, i + 5))).toEqual(
          new Set(["+", "-", "*", "//", "%"]),
        );
        if (i) expect(ops[i]).not.toBe(ops[i - 1]);
      }
    }
});

test("programming topics change logic, not only literals", () => {
  for (const topic of topics.filter((t) => t !== "Campuran"))
    for (const difficulty of ["Easy", "Medium"] as const)
      for (const format of ["Isian", "Pilihan", "Hilang"] as const) {
        const qs = batch(
          { ...defaults("pemrograman"), topic, difficulty, format },
          "patterns",
        )();
        const codes = qs.map(
          (q) => q.program?.code.replace("___", q.answer) ?? "",
        );
        const patterns = new Set(
          codes.map((code) => code.replace(/\d+|"\w+"/g, "#")),
        );
        expect(
          patterns.size,
          topic + " " + difficulty + " " + format,
        ).toBeGreaterThanOrEqual(3);
        if (["Variabel", "Perulangan", "Fungsi", "Debugging"].includes(topic)) {
          const ops = codes.map(
            (code) => code.match(/(?:x |return n )(\/\/|[+*%-])=? /)?.[1],
          );
          for (const start of [0, 5])
            expect(new Set(ops.slice(start, start + 5)), topic).toEqual(
              new Set(["+", "-", "*", "//", "%"]),
            );
        }
      }
});
