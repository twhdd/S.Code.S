"use client";

import type { KeyboardEvent } from "react";
import { Button } from "@/components/ui/Button";

/** The attributes of one file's panel. */
export const filePanel = (file: string, selected: string) => ({
  role: "tabpanel",
  id: `file-panel-${file}`,
  "aria-labelledby": `file-tab-${file}`,
  hidden: file !== selected,
});

/** Arrow keys, Home and End for a row of tabs with one tab stop. */
export function arrowKeys<T extends string>(names: readonly T[], selected: T, onSelect: (name: T) => void, id: (name: T) => string) {
  return (event: KeyboardEvent<HTMLDivElement>) => {
    const at = names.indexOf(selected);
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: names.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = names[(to + names.length) % names.length];
    onSelect(next);
    document.getElementById(id(next))?.focus();
  };
}

type Props = { files: string[]; selected: string; onSelect: (file: string) => void };

/** One tab stop for the row: arrow keys, Home and End move between the files. */
export function FileTabs({ files, selected, onSelect }: Props) {
  return (
    <div role="tablist" aria-label="Files" onKeyDown={arrowKeys(files, selected, onSelect, (file) => `file-tab-${file}`)} className="mb-2 flex flex-wrap gap-2">
      {files.map((file) => (
        <Button
          key={file}
          role="tab"
          id={`file-tab-${file}`}
          aria-selected={file === selected}
          aria-controls={`file-panel-${file}`}
          tabIndex={file === selected ? 0 : -1}
          variant={file === selected ? "primary" : "quiet"}
          className="font-mono text-sm"
          onClick={() => onSelect(file)}
        >
          {file}
        </Button>
      ))}
    </div>
  );
}
