"use client";
import Link from "next/link";
import { useRouter, useParams, usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { NeoMascot } from "./NeoMascot";
import { NeoLabLogo } from "./NeoLabLogo";
import { BackgroundMusic } from "./BackgroundMusic";
import { SmartphoneFrame } from "./SmartphoneFrame";
import { WorldIllustration } from "./WorldIllustration";
import {
  WORLDS,
  LOGIKA_GAMES,
  isClassicWorldId,
  getWorldById,
} from "@/worlds/catalog";
import { type Game } from "@/engine/config";
import { useSettings, update } from "@/lib/settings";
import { resetSession } from "@/lib/session";
import { Settings, House } from "lucide-react";

export function paths(g: Game) {
  const classic = isClassicWorldId(g),
    prefix = classic ? "" : g === "kraepelin" ? "/kraepelin" : "/logika";
  const setup = classic
    ? "/latihan/" + g
    : g === "kraepelin"
      ? prefix
      : prefix + "/" + g;
  return {
    setup,
    play: classic ? "/main/" + g : setup + "/main",
    result: prefix + "/hasil",
  };
}
export function useGame() {
  const { dunia, game } = useParams();
  const path = usePathname();
  if (typeof dunia === "string" && isClassicWorldId(dunia)) return dunia;
  if (path.startsWith("/kraepelin")) return "kraepelin";
  return LOGIKA_GAMES.find((x) => x.id === game)?.id;
}
export function title(g: Game) {
  return getWorldById(g)?.name ?? LOGIKA_GAMES.find((x) => x.id === g)?.name;
}
export function Frame({
  children,
  playing = false,
}: {
  children: ReactNode;
  playing?: boolean;
}) {
  return (
    <SmartphoneFrame>
      <BackgroundMusic track={playing ? "game" : "landing"} />
      <main className="practice mx-auto w-full max-w-4xl p-3 sm:p-6">
        {!playing && (
          <header className="flex items-center justify-between mb-6">
            <Link
              href="/"
              className="flex items-center gap-2 font-display text-3xl"
            >
              <NeoLabLogo size={42} />
              NeoLab
            </Link>
            <Link href="/pengaturan" className="chip" aria-label="Pengaturan">
              <Settings />
            </Link>
          </header>
        )}
        {children}
      </main>
    </SmartphoneFrame>
  );
}
export function Intro({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-4 items-center justify-center mb-5">
      <NeoMascot size={78} />
      <h1>{children}</h1>
    </div>
  );
}
export function Home() {
  useEffect(resetSession, []);
  return (
    <Frame>
      <Intro>Mau latihan apa hari ini?</Intro>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {WORLDS.map((w) => (
          <Link
            key={w.id}
            href={w.id === "logika" ? "/logika" : paths(w.id).setup}
            className="panel flex flex-col items-center text-center gap-2 hover:border-[var(--primary)]"
          >
            <WorldIllustration
              size={72}
              color={w.color}
              symbol={w.symbol}
              textColor={w.darkTextOnColor}
            />
            <strong className="font-display text-lg">{w.name}</strong>
          </Link>
        ))}
      </div>
    </Frame>
  );
}
export function Logic() {
  return (
    <Frame>
      <Link className="chip" href="/">
        ← Kembali
      </Link>
      <Intro>Kota Logika</Intro>
      <div className="grid gap-3 sm:grid-cols-2">
        {LOGIKA_GAMES.map((g) => (
          <Link key={g.id} className="panel" href={paths(g.id).setup}>
            <h2>{g.name}</h2>
            {g.description}
          </Link>
        ))}
      </div>
    </Frame>
  );
}
export function SettingsPage() {
  const router = useRouter();
  const s = useSettings((x) => x.settings);
  const labels = {
    soundEnabled: "Efek suara",
    musicEnabled: "Musik",
    hapticsEnabled: "Getaran",
    smartphoneMode: "Mode ponsel",
    largeFont: "Huruf besar",
    reducedMotion: "Kurangi gerakan",
  };
  return (
    <Frame>
      <button
        className="chip"
        onClick={() =>
          window.history.length > 1
            ? window.history.back()
            : router.replace("/")
        }
      >
        ← Kembali
      </button>
      <Intro>Pengaturan</Intro>
      <section className="panel stack">
        <label>
          Tema gelap
          <input
            type="checkbox"
            checked={s.theme === "dark"}
            onChange={(e) =>
              update({ theme: e.target.checked ? "dark" : "light" })
            }
          />
        </label>
        <label>
          Huruf ramah disleksia
          <input
            type="checkbox"
            checked={s.fontStyle === "dyslexic"}
            onChange={(e) =>
              update({ fontStyle: e.target.checked ? "dyslexic" : "standard" })
            }
          />
        </label>
        {Object.entries(labels).map(([k, v]) => (
          <label key={k}>
            {v}
            <input
              type="checkbox"
              checked={s[k as keyof typeof labels]}
              onChange={(e) => update({ [k]: e.target.checked })}
            />
          </label>
        ))}
        <Back />
      </section>
    </Frame>
  );
}
export function Back() {
  return (
    <Link className="chip" onClick={resetSession} href="/">
      <House size={18} /> Kembali ke Beranda
    </Link>
  );
}
export function Loading() {
  return (
    <Frame>
      <Intro>Neo sedang menyiapkan soalmu...</Intro>
    </Frame>
  );
}
export function Fallback({
  message = "Permainan tidak ditemukan.",
  game,
  retry,
}: {
  message?: string;
  game?: Game;
  retry?: () => void;
}) {
  return (
    <Frame>
      <Intro>{message}</Intro>
      <div className="stack">
        {retry && (
          <button className="go" onClick={retry}>
            Coba Lagi
          </button>
        )}
        {game && (
          <Link className="chip" href={paths(game).setup}>
            Ubah Pengaturan
          </Link>
        )}
        <Back />
      </div>
    </Frame>
  );
}
