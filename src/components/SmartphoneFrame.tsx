"use client";

import { useSettings } from "@/lib/settings";

export function SmartphoneFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const hydrated = useSettings((s) => s.hydrated);
  const smartphoneMode = useSettings(s=>s.settings.smartphoneMode) && hydrated;
  if (!smartphoneMode) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[100dvh] w-full bg-[var(--bg-elevated)] flex justify-center">
      <div className="w-full max-w-[430px] min-h-[100dvh] bg-[var(--bg-base)] sm:border-x-2 sm:border-[var(--border)] flex flex-col">
        {children}
      </div>
    </div>
  );
}
