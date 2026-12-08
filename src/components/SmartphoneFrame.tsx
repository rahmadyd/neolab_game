"use client";

import { selectActiveProfile, useNeoLabStore } from "@/lib/store";

export function SmartphoneFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const hydrated = useNeoLabStore((s) => s.hydrated);
  const profile = useNeoLabStore(selectActiveProfile);
  const smartphoneMode = hydrated ? (profile?.settings.smartphoneMode ?? false) : false;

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
