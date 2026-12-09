"use client";

import { AppShell } from "@/components/AppShell";
import { selectActiveProfile, useNeoLabStore } from "@/lib/store";

interface SwitchRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

function SwitchRow({
  id,
  label,
  description,
  checked,
  onToggle,
}: SwitchRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div>
        <label htmlFor={id} className="font-display font-bold text-base block">
          {label}
        </label>
        <p className="text-xs text-[var(--text-secondary)]">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 transition-colors ${
          checked
            ? "bg-[var(--primary)] border-[var(--primary-shadow)]"
            : "bg-[var(--bg-elevated)] border-[var(--border)]"
        }`}
      >
        <span
          className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-7" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function PengaturanPage() {
  const profile = useNeoLabStore(selectActiveProfile);
  const createProfile = useNeoLabStore((s) => s.createProfile);
  const updateSettings = useNeoLabStore((s) => s.updateSettings);

  const settings = profile?.settings ?? {
    theme: "light",
    soundEnabled: true,
    musicEnabled: true,
    hapticsEnabled: true,
    smartphoneMode: false,
    fontStyle: "standard",
    largeFont: false,
    reducedMotion: false,
    showKeypadOnDesktop: false,
  };

  const ensureAndToggle = (partial: Partial<typeof settings>) => {
    if (!profile) {
      createProfile({ nickname: "Penjelajah", avatar: "robot_ungu", grade: "umum" });
    }
    updateSettings(partial);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <header className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Markas Neo & Pengaturan
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Atur suara, tampilan, font ramah baca, dan lainnya.
          </p>
        </header>

        {/* Settings Switches */}
        <section className="rounded-[24px] border-2 border-[var(--border)] bg-[var(--bg-surface)] p-5 divide-y-2 divide-[var(--border)]">
          <h2 className="font-display text-xl font-bold pb-3">Pengaturan</h2>

          <SwitchRow
            id="v2-smartphone-mode"
            label="Mode Web Smartphone (HP)"
            description="Tampilan ramping 1 kolom dengan navigasi bawah dan keypad di layar."
            checked={settings.smartphoneMode ?? false}
            onToggle={() =>
              ensureAndToggle({
                smartphoneMode: !(settings.smartphoneMode ?? false),
              })
            }
          />

          <SwitchRow
            id="v2-haptics"
            label="Getar Halus di HP"
            description="Getaran ringan saat mengetuk angka atau menjawab benar di smartphone."
            checked={settings.hapticsEnabled ?? true}
            onToggle={() =>
              ensureAndToggle({
                hapticsEnabled: !(settings.hapticsEnabled ?? true),
              })
            }
          />

          <SwitchRow
            id="v2-theme"
            label="Mode Gelap"
            description="Latar ungu gelap yang nyaman untuk bermain di malam hari."
            checked={settings.theme === "dark"}
            onToggle={() =>
              ensureAndToggle({
                theme: settings.theme === "dark" ? "light" : "dark",
              })
            }
          />

          <SwitchRow
            id="v2-sound"
            label="Efek Suara Ceria"
            description="Suara singkat saat jawaban benar atau menyelesaikan level."
            checked={settings.soundEnabled}
            onToggle={() =>
              ensureAndToggle({ soundEnabled: !settings.soundEnabled })
            }
          />

          <SwitchRow
            id="v2-music"
            label="Musik Latar"
            description="Melodi berbeda di halaman utama dan saat sedang bermain."
            checked={settings.musicEnabled}
            onToggle={() =>
              ensureAndToggle({ musicEnabled: !settings.musicEnabled })
            }
          />

          <SwitchRow
            id="v2-dyslexic"
            label="Font Ramah Disleksia (Lexend)"
            description="Jarak huruf lebih lega untuk membantu kemudahan membaca."
            checked={settings.fontStyle === "dyslexic"}
            onToggle={() =>
              ensureAndToggle({
                fontStyle:
                  settings.fontStyle === "dyslexic" ? "standard" : "dyslexic",
              })
            }
          />

          <SwitchRow
            id="v2-large-font"
            label="Huruf Lebih Besar"
            description="Perbesar seluruh ukuran teks dan label tombol."
            checked={settings.largeFont}
            onToggle={() =>
              ensureAndToggle({ largeFont: !settings.largeFont })
            }
          />

          <SwitchRow
            id="v2-motion"
            label="Kurangi Animasi"
            description="Matikan pantulan tombol dan konfeti saat bermain."
            checked={settings.reducedMotion}
            onToggle={() =>
              ensureAndToggle({ reducedMotion: !settings.reducedMotion })
            }
          />

          <SwitchRow
            id="v2-desktop-keypad"
            label="Tampilkan Keypad di Komputer"
            description="Munculkan keypad angka di layar selain input keyboard."
            checked={settings.showKeypadOnDesktop}
            onToggle={() =>
              ensureAndToggle({
                showKeypadOnDesktop: !settings.showKeypadOnDesktop,
              })
            }
          />
        </section>
      </div>
    </AppShell>
  );
}
