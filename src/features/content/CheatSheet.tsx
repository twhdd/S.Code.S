"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { useHydrated } from "@/lib/useHydrated";

export type Section = { title: string; text: string; body: ReactNode };

export function CheatSheet({ sections }: { sections: Section[] }) {
  const [search, setSearch] = useState("");
  const hydrated = useHydrated();
  const words = search.trim().toLowerCase();
  const shown = sections.filter((section) => `${section.title}\n${section.text}`.toLowerCase().includes(words));
  return (
    <>
      <div className="mt-6 flex flex-wrap items-end gap-3 print:hidden">
        <label className="grow text-sm font-bold">
          Search the cheat sheet
          <input
            type="search"
            disabled={!hydrated}
            className="mt-1 block min-h-11 w-full rounded-panel border border-line bg-panel px-3 font-normal"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <Button variant="quiet" onClick={() => window.print()}>
          Print
        </Button>
      </div>
      {shown.length === 0 && <p className="mt-6">Nothing matches.</p>}
      {shown.map((section) => (
        <section key={section.title} className="lesson-text mt-8 break-inside-avoid">
          <h2 className="text-2xl font-bold">{section.title}</h2>
          {section.body}
        </section>
      ))}
    </>
  );
}
