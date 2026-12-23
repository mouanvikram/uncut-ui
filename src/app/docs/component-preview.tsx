"use client";

import Link from "next/link";
import Image from "next/image";
import { CommandLineIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CopyButton } from "@/components/ui/copy-button";
import { useRef, useState, type ReactNode } from "react";

const packageManagers = {
  npm: "npx",
  Yarn: "yarn dlx",
  pnpm: "pnpm dlx",
  Bun: "bunx --bun",
};

const shadcnPackage = "shadcn@latest";
type PackageManager = keyof typeof packageManagers;
const controlClass = "min-h-10 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium";
const managerNames = Object.keys(packageManagers) as PackageManager[];

function installCommand(manager: PackageManager, item: string) {
  return `${packageManagers[manager]} ${shadcnPackage} add @uncut-ui/${item}`;
}

function PackageManagerLogo({ name, monochrome = false }: { name: PackageManager; monochrome?: boolean }) {
  return <Image src={`/package-managers/${name.toLowerCase()}.svg`} alt="" width={18} height={18} className={`shrink-0 ${monochrome ? "brightness-0 dark:invert" : ""}`} />;
}

export function InstallCodeBlock({ item, manager, onManagerChange }: {
  item: string;
  manager: PackageManager;
  onManagerChange: (name: PackageManager) => void;

}) {
  const runner = packageManagers[manager];


  return (
    <div className="min-w-0 rounded-[var(--radius-xl)] bg-[#f1f1f1] px-3 py-2 dark:bg-[var(--surface)]">
      <div className="flex items-start gap-1">
        <HugeiconsIcon icon={CommandLineIcon} size={22} strokeWidth={2} aria-hidden="true" className="mt-[7px] shrink-0 text-[var(--foreground)]" />
        <div role="group" aria-label="Install command package manager" className="flex min-w-0 flex-1 flex-wrap gap-x-1">
          {managerNames.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={manager === name}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-md)] px-2 text-sm text-[var(--foreground-secondary)] aria-pressed:font-semibold aria-pressed:text-[var(--foreground)]"
              onClick={() => onManagerChange(name)}
            >
              <PackageManagerLogo name={name} monochrome={manager !== name} />
              {name}
            </button>
          ))}
        </div>
        <CopyButton value={installCommand(manager, item)} label="Copy install command" iconOnly className="size-9 rounded-[var(--radius-md)] text-[var(--foreground-secondary)] hover:bg-[var(--surface-contrast)]" />
      </div>
      <pre dir="ltr" className="overflow-x-auto py-3 text-left text-sm">
        <code>
          <span className="text-[#a03928] dark:text-[#ffa491]">{runner}</span>{" "}
          <span className="text-[#235c94] dark:text-[#91c8ff]">{shadcnPackage}</span>{" add "}
          <span className="text-[#17634a] dark:text-[#8bd7b9]">@uncut-ui/{item}</span>
        </code>
      </pre>
    </div>
  );
}

export function ComponentPreview({ children, item, title, code, center = true }: {
  children: ReactNode;
  item: string;
  title: string;
  code: string;
  center?: boolean;
}) {
  const [view, setView] = useState<"Preview" | "Code">("Preview");
  const [manager, setManager] = useState<keyof typeof packageManagers>("npm");
  const managerTrigger = useRef<HTMLElement>(null);
  const command = installCommand(manager, item);
  const prompt = `Use Uncut UI to add ${title} to this React project. Follow the Uncut UI installation guide to configure the @uncut-ui shadcn registry if needed, then install @uncut-ui/${item} with the project's package manager. Use this example as a starting point:\n\n${code}`;

  return (
    <div className="space-y-8">
      <section aria-label={`${title} demo`} className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Display mode" className="flex gap-1 rounded-[var(--radius-lg)] bg-[var(--canvas)] p-1">
            {(["Preview", "Code"] as const).map((mode) => (
              <button key={mode} type="button" aria-pressed={view === mode} className="min-h-9 cursor-pointer rounded-[var(--radius-md)] px-3 text-sm aria-pressed:bg-[var(--surface)] aria-pressed:shadow-sm" onClick={() => setView(mode)}>
                {mode}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <details
              className="group relative"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && event.currentTarget.open) {
                  event.currentTarget.open = false;
                  managerTrigger.current?.focus();
                }
              }}
            >
              <summary ref={managerTrigger} aria-label={`Package manager: ${manager}`} className={`${controlClass} flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden`}>
                <PackageManagerLogo name={manager} />
                {manager}
                <span aria-hidden="true" className="size-1.5 rotate-45 border-e border-b group-open:rotate-225" />
              </summary>
              <div role="group" aria-label="Package managers" className="absolute start-0 top-full z-10 mt-1 grid min-w-32 gap-1 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-1 shadow-md">
              {managerNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={manager === name}
                  className="flex min-h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-md)] px-2 text-sm text-[var(--foreground-secondary)] aria-pressed:font-semibold aria-pressed:text-[var(--foreground)]"
                  onClick={(event) => {
                    setManager(name);
                    const dropdown = event.currentTarget.closest("details");
                    if (dropdown) dropdown.open = false;
                    managerTrigger.current?.focus();
                  }}
                >
                  <PackageManagerLogo name={name} monochrome={manager !== name} />
                  {name}
                </button>
              ))}
              </div>
            </details>
            <CopyButton value={command} label="Copy install" className={controlClass} />
            <CopyButton value={prompt} label="Copy prompt" className={controlClass} />
          </div>
        </div>
        <div className="rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--canvas)] p-2 sm:p-4">
          <div
            hidden={view !== "Preview"}
            className={`min-h-[clamp(19rem,54vh,38rem)] rounded-[var(--radius-lg)] border border-[var(--border)] bg-[#fcfcfc] p-4 dark:bg-[var(--surface)] ${view === "Preview" && center ? "grid grid-cols-[minmax(0,1fr)] place-items-center text-center" : ""}`}
          >
            {children}
          </div>
          {view === "Code" && (
            <pre className="min-h-[clamp(19rem,54vh,38rem)] overflow-x-auto rounded-[var(--radius-lg)] bg-[#fcfcfc] p-4 text-sm dark:bg-[var(--surface)]"><code>{code}</code></pre>
          )}
        </div>
      </section>
      <section className="space-y-3">
        <h2>Installation</h2>
        <p>Configure the registry using the <Link href="/docs/registry">installation guide</Link>, then run:</p>
        <InstallCodeBlock item={item} manager={manager} onManagerChange={setManager} />
        <details className="text-sm">
          <summary className="w-fit cursor-pointer">View AI prompt</summary>
          <pre className="mt-2 rounded-[var(--radius-lg)] bg-[var(--surface)] p-4 whitespace-pre-wrap wrap-anywhere"><code>{prompt}</code></pre>
        </details>
      </section>
    </div>
  );
}
