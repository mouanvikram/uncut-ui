"use client";

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState } from "react";

export function CopyButton({ value, label, iconOnly = false, className }: {
  value: string;
  label: string;
  iconOnly?: boolean;
  className?: string;
}) {
  const [feedback, setFeedback] = useState<{ value: string; copied: boolean }>();
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef(false);
  const mounted = useRef(false);
  const currentFeedback = feedback?.value === value ? feedback : undefined;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(resetTimer.current);
    };
  }, []);

  async function copy() {
    if (pending.current) return;
    pending.current = true;
    let copied = false;
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch {
      // The original text remains available to select and copy.
    } finally {
      pending.current = false;
    }
    if (!mounted.current) return;
    clearTimeout(resetTimer.current);
    setFeedback({ value, copied });
    resetTimer.current = setTimeout(() => setFeedback(undefined), 1500);
  }

  return (
    <span className="relative inline-flex shrink-0">
      <button
        type="button"
        aria-label={label}
        title={currentFeedback ? currentFeedback.copied ? "Copied" : "Could not copy" : label}
        className={`inline-flex cursor-pointer items-center justify-center gap-2 motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-95 motion-safe:active:translate-y-px ${className ?? ""}`}
        onClick={copy}
      >
        <HugeiconsIcon icon={currentFeedback?.copied ? Tick02Icon : Copy01Icon} size={17} aria-hidden="true" />
        {!iconOnly && label}
      </button>
      <span role="status" className={currentFeedback?.copied === false ? "absolute end-0 top-full z-20 mt-1 w-max max-w-48 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-2 text-xs shadow-sm" : "sr-only"}>
        {currentFeedback && (currentFeedback.copied ? "Copied to clipboard" : "Could not copy. Select and copy the text manually.")}
      </span>
    </span>
  );
}
