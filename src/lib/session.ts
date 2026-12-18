import { create } from "zustand";
import { batch, check, type Config, type Question } from "@/engine/generator";

type Status =
  | "idle"
  | "configuring"
  | "preparing"
  | "playing"
  | "paused"
  | "completed"
  | "reviewing"
  | "error";
type Attempt = { q: Question; value: string; ok: boolean; ms: number };
type State = {
  id: string;
  status: Status;
  config?: Config;
  queue: Question[];
  index: number;
  attempts: Attempt[];
  elapsed: number;
  since: number;
  last: number;
  deadline: number;
  combo: number;
  best: number;
  error: string;
  next?: () => Question[];
  retry: boolean;
};
const empty = (): State => ({
  id: "",
  status: "idle",
  queue: [],
  index: 0,
  attempts: [],
  elapsed: 0,
  since: 0,
  last: 0,
  deadline: 0,
  combo: 0,
  best: 0,
  error: "",
  retry: false,
});
export const useSession = create<State>(() => empty());
const { getState: get, setState: set } = useSession;
let serial = 0;
export function resetSession() {
  set(empty(), true);
}
export function configure() {
  set({ ...empty(), status: "configuring" }, true);
}
export function startSession(config: Config, retry?: Question[]) {
  if (!["idle", "configuring", "reviewing", "error"].includes(get().status))
    return;
  const id = Date.now() + "-" + ++serial;
  set(
    {
      ...empty(),
      id,
      config,
      status: "preparing",
      queue: retry ?? [],
      retry: !!retry,
    },
    true,
  );
  return id;
}
export function restartSession(id: string, wrong = false) {
  const s = get();
  if (s.id !== id || s.status !== "reviewing" || !s.config) return;
  const list = wrong
    ? s.attempts.filter((a) => !a.ok).map((a) => a.q)
    : undefined;
  if (list && !list.length) return;
  return startSession(s.config, list);
}
export function prepare(id: string) {
  const s = get(),
    c = s.config;
  if (!c || s.id !== id || s.status !== "preparing") return;
  try {
    const next = s.retry ? undefined : batch(c, id);
    const queue = next ? next() : s.queue;
    if (!queue.length) throw Error("Tidak ada soal yang cocok.");
    set({
      queue,
      next,
      status: "playing",
      deadline: s.retry && c.game === "kraepelin" ? 0 : c.seconds * 1000,
      since: performance.now(),
    });
  } catch (e) {
    set({
      status: "error",
      error: e instanceof Error ? e.message : "Periksa pengaturan.",
    });
  }
}
export function elapsed(s: State, now = performance.now()) {
  return s.elapsed + (s.status === "playing" ? now - s.since : 0);
}
function advance(s: State, index: number, time: number, now: number) {
  const c = s.config;
  if (!c) return;
  if (index >= s.queue.length) {
    if (c.count || s.retry || c.game === "kraepelin") {
      set({ status: "completed", elapsed: time });
      return;
    }
    try {
      const queue = s.next?.();
      if (!queue?.length) throw Error();
      set({ queue, index: 0 });
    } catch {
      set({ status: "error", error: "Soal habis. Ubah pengaturan." });
    }
  } else
    set({
      index,
      deadline:
        !s.retry && c.game === "kraepelin" && index % 26 === 0
          ? time + c.seconds * 1000
          : s.deadline,
    });
  set({ last: time, since: now, elapsed: time });
}
export function tick(id: string, now = performance.now()) {
  const s = get();
  if (s.id !== id || s.status !== "playing") return false;
  const time = elapsed(s, now);
  if (s.deadline && time >= s.deadline) {
    if (s.config?.game === "kraepelin" && !s.retry) {
      const skipped =
        1 + Math.floor((time - s.deadline) / (s.config.seconds * 1000));
      const end =
        s.deadline +
        (Math.min(skipped, s.config.columns - Math.floor(s.index / 26)) - 1) *
          s.config.seconds *
          1000;
      advance(
        s,
        (Math.floor(s.index / 26) + skipped) * 26,
        end,
        now - (time - end),
      );
    } else set({ status: "completed", elapsed: s.deadline });
    return false;
  }
  return true;
}
export function pause(id: string) {
  const now = performance.now();
  if (tick(id, now)) set({ status: "paused", elapsed: elapsed(get(), now) });
}
export function resume(id: string) {
  if (get().id === id && get().status === "paused")
    set({ status: "playing", since: performance.now() });
}
export function finish(id: string) {
  if (tick(id)) set({ status: "completed", elapsed: elapsed(get()) });
}
export function review(id: string) {
  if (get().id !== id || get().status !== "completed") return false;
  set({ status: "reviewing" });
  return true;
}
export function submit(id: string, q: Question, value: string) {
  const now = performance.now(),
    s = get();
  if (!value.trim() || !tick(id, now) || s.queue[s.index] !== q) return;
  const ok = check(q, value.trim()),
    time = elapsed(s, now),
    combo = ok ? s.combo + 1 : 0;
  set({
    combo,
    best: Math.max(combo, s.best),
    attempts: [...s.attempts, { q, value, ok, ms: time - s.last }],
  });
  advance(s, s.index + 1, time, now);
  return ok;
}
