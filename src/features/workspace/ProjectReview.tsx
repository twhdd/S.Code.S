"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

/** Shown once every check passes. The project is finished when each line has been ticked. */
export function ReviewForm({ items, onFinish }: { items: string[]; onFinish: () => Promise<void> }) {
  const [ticked, setTicked] = useState<string[]>([]);
  const [finishing, setFinishing] = useState(false);
  return (
    <fieldset className="mt-4">
      <legend className="font-bold">Before you finish, check your own work</legend>
      {items.map((item) => (
        <label key={item} className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            className="size-5 accent-[var(--accent)]"
            checked={ticked.includes(item)}
            onChange={(event) =>
              setTicked(event.target.checked ? [...ticked, item] : ticked.filter((other) => other !== item))
            }
          />
          {item}
        </label>
      ))}
      <Button
        className="mt-2"
        disabled={finishing || ticked.length < items.length}
        onClick={() => {
          setFinishing(true);
          void onFinish();
        }}
      >
        Finish project
      </Button>
    </fieldset>
  );
}

export function Comparison({ code, solution }: { code: string; solution: string }) {
  return (
    <section aria-label="Compare with a sample solution" className="mt-4 grid gap-4 lg:grid-cols-2">
      {[
        { title: "Your code", text: code },
        { title: "Sample solution", text: solution },
      ].map(({ title, text }) => (
        <div key={title} className="min-w-0">
          <h2 className="mb-2 font-bold">{title}</h2>
          <pre
            tabIndex={0}
            aria-label={title}
            className="overflow-x-auto rounded-panel border border-line bg-panel p-3 font-mono text-sm"
          >
            {text}
          </pre>
        </div>
      ))}
    </section>
  );
}
