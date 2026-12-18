import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
      <Link to="/" className="flex items-center gap-2.5">
        <img src="/favicon.svg" alt="" width={32} height={32} className="size-8 rounded-lg" />
        <span className="font-display text-2xl leading-none tracking-tight">
          CV Express <span className="text-primary italic">IA</span>
        </span>
      </Link>
      {children}
    </header>
  );
}
