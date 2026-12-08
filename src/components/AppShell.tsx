"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Coins,
  Flame,
  Gamepad2,
  Monitor,
  Moon,
  Settings,
  Smartphone,
  Star,
  Sun,
} from "lucide-react";
import { KidAvatar } from "@/components/KidAvatar";
import { NeoMascot } from "@/components/NeoMascot";
import {
  getTotalStars,
  selectActiveProfile,
  useNeoLabStore,
} from "@/lib/store";

const NAV_ITEMS = [
  { href: "/", label: "Main", icon: Gamepad2 },
  { href: "/pengaturan", label: "Neo", icon: Settings },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hydrated = useNeoLabStore((s) => s.hydrated);
  const profile = useNeoLabStore(selectActiveProfile);
  const toggleTheme = useNeoLabStore((s) => s.toggleTheme);
  const toggleSmartphoneMode = useNeoLabStore((s) => s.toggleSmartphoneMode);

  const totalStars = hydrated ? getTotalStars(profile) : 0;
  const coins = hydrated && profile ? profile.coins : 0;
  const streakDays = hydrated && profile ? profile.streak.current : 0;
  const theme = hydrated && profile ? profile.settings.theme : "light";
  const smartphoneMode = hydrated
    ? (profile?.settings.smartphoneMode ?? false)
    : false;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname.startsWith("/dunia");
    return pathname === href;
  };

  return (
    <div
      className={`min-h-[100dvh] flex flex-col ${
        smartphoneMode
          ? "bg-[var(--bg-elevated)] items-center"
          : "lg:flex-row bg-[var(--bg-base)]"
      } text-[var(--text-primary)]`}
    >
      {/* Desktop Sidebar (hidden in Smartphone Mode) */}
      {!smartphoneMode && (
        <aside
          aria-label="Navigasi utama"
          className="hidden lg:flex lg:w-68 lg:shrink-0 lg:flex-col lg:justify-between border-r-2 border-[var(--border)] bg-[var(--bg-surface)] px-5 py-6 sticky top-0 h-screen"
        >
          <div className="space-y-7">
            <Link
              href="/"
              className="flex items-center gap-3 p-2 rounded-2xl hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <NeoMascot
                size={44}
                expression="senang"
                equipped={profile?.equipped}
              />
              <div>
                <span className="font-display font-bold text-2xl tracking-tight block leading-none">
                  NeoLab
                </span>
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Markas Robot Hitung
                </span>
              </div>
            </Link>

            <nav className="space-y-2">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3.5 px-4 min-h-[54px] rounded-2xl font-display font-semibold text-base transition-colors border-2 ${
                      active
                        ? "bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary-shadow)]"
                        : "bg-transparent text-[var(--text-primary)] border-transparent hover:bg-[var(--bg-elevated)]"
                    }`}
                  >
                    <Icon className="w-6 h-6 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2.5 pt-4 border-t-2 border-[var(--border)]">
            <button
              type="button"
              onClick={toggleSmartphoneMode}
              className="w-full flex items-center justify-center gap-2 min-h-[46px] rounded-2xl border-2 border-[var(--primary)]/40 bg-[var(--bg-elevated)] text-xs font-bold text-[var(--primary)] hover:border-[var(--primary)] transition-colors"
            >
              <Smartphone className="w-4 h-4" aria-hidden="true" />
              Aktifkan Mode HP
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "light"
                  ? "Aktifkan mode gelap"
                  : "Aktifkan mode terang"
              }
              className="w-full flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border-2 border-[var(--border)] bg-[var(--bg-surface)] text-xs font-bold hover:border-[var(--primary)]"
            >
              {theme === "light" ? (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  Mode Gelap
                </>
              ) : (
                <>
                  <Sun
                    className="w-3.5 h-3.5 text-[var(--accent-yellow)]"
                    aria-hidden="true"
                  />
                  Mode Terang
                </>
              )}
            </button>
          </div>
        </aside>
      )}

      {/* Main Column (430px centered shell when Smartphone Mode is enabled) */}
      <div
        className={`flex-1 min-w-0 flex flex-col w-full ${
          smartphoneMode
            ? "max-w-[430px] min-h-[100dvh] bg-[var(--bg-base)] sm:border-x-2 sm:border-[var(--border)] shadow-lg"
            : ""
        }`}
      >
        {/* Top Status Bar */}
        <header className="sticky top-0 z-30 border-b-2 border-[var(--border)] bg-[var(--bg-surface)] px-3 sm:px-5 pt-[max(0.65rem,env(safe-area-inset-top))] pb-2.5">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-h-[44px] pr-1.5 min-w-0">
              <KidAvatar avatar={profile?.avatar ?? "robot_ungu"} size={38} />
              <span
                className={`font-display font-bold text-base truncate ${
                  smartphoneMode ? "max-w-[110px]" : "sm:text-lg max-w-[125px] sm:max-w-none"
                }`}
              >
                {hydrated && profile ? `Halo, ${profile.nickname}!` : "Halo!"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div
                title="Api Semangat"
                className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] text-xs font-bold tabular-nums"
              >
                <Flame
                  className="w-4 h-4 text-[var(--accent-orange)] fill-current"
                  aria-hidden="true"
                />
                <span>{hydrated ? streakDays : "..."}</span>
              </div>

              <div
                title="Total Bintang"
                className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] text-xs font-bold tabular-nums"
              >
                <Star
                  className="w-4 h-4 text-[var(--accent-yellow)] fill-current"
                  aria-hidden="true"
                />
                <span>{hydrated ? totalStars : "..."}</span>
              </div>

              <div
                title="Koin Neo"
                className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] text-xs font-bold tabular-nums"
              >
                <Coins
                  className="w-4 h-4 text-[var(--accent-orange)]"
                  aria-hidden="true"
                />
                <span>{hydrated ? coins : "..."}</span>
              </div>

              {smartphoneMode && (
                <button
                  type="button"
                  onClick={toggleSmartphoneMode}
                  aria-label="Kembali ke mode desktop"
                  title="Mode Desktop"
                  className="hidden md:inline-flex w-10 h-10 rounded-full border-2 border-[var(--border)] bg-[var(--bg-elevated)] items-center justify-center hover:border-[var(--primary)]"
                >
                  <Monitor className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </header>

        <main
          className={`flex-1 w-full max-w-4xl mx-auto px-3.5 sm:px-5 py-4 sm:py-6 ${
            smartphoneMode
              ? "pb-[calc(5.2rem+env(safe-area-inset-bottom))]"
              : "pb-[calc(5.2rem+env(safe-area-inset-bottom))] lg:pb-10"
          }`}
        >
          {children}
        </main>

        {/* Bottom Tab Bar (always visible on mobile & whenever Smartphone Mode is on) */}
        <nav
          aria-label="Navigasi bawah"
          className={`${
            smartphoneMode ? "sticky bottom-0 mt-auto" : "lg:hidden fixed bottom-0 inset-x-0"
          } z-30 border-t-2 border-[var(--border)] bg-[var(--bg-surface)] px-2 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))]`}
        >
          <div className="grid grid-cols-2 gap-1 max-w-lg mx-auto">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 min-h-[58px] py-1 rounded-2xl font-display text-xs font-bold transition-colors ${
                    active
                      ? "text-[var(--primary)] bg-[var(--bg-elevated)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="w-6 h-6" aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
