"use client";

import { NeoMascot } from "@/components/NeoMascot";
import type { AccessorySlot, NeoExpression } from "@/types/neolab";

interface NeoBubbleProps {
  message: string;
  expression?: NeoExpression;
  equipped?: Partial<Record<AccessorySlot, string>>;
  compact?: boolean;
}

export function NeoBubble({
  message,
  expression = "senang",
  equipped,
  compact = false,
}: NeoBubbleProps) {
  return (
    <div className="flex items-center gap-3">
      <NeoMascot
        expression={expression}
        size={compact ? 58 : 74}
        equipped={equipped}
      />
      <div className="relative rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm sm:text-base font-semibold text-[var(--text-primary)] shadow-sm">
        <span>{message}</span>
      </div>
    </div>
  );
}
