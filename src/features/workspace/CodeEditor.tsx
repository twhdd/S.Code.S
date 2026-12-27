"use client";

import { useEffect, useRef, useState } from "react";


type EditorModule = typeof import("../editor/monaco");

function loadStyles() {
  if (document.querySelector("link[data-editor]")) return;
  const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "/editor/editor.css" });
  link.dataset.editor = "";
  document.head.append(link);
}

/** Monaco, or a plain text box if it cannot be loaded. */
/** `language` is the editor's name for it, and `label` what a screen reader calls the box. */
type Props = { value: string; onChange: (value: string) => void; language: string; label?: string };

export function CodeEditor({ value, onChange, language, label = "Code" }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef({ value, onChange });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    latest.current = { value, onChange };
  });

  useEffect(() => {
    let dispose: (() => void) | undefined;
    let left = false;
    loadStyles();
    const address = "/editor/editor.js";
    import(/* turbopackIgnore: true */ /* webpackIgnore: true */ address)
      .then(({ createEditor }: EditorModule) => {
        const changed = (next: string) => latest.current.onChange(next);
        if (!left) dispose = createEditor(host.current!, latest.current.value, changed, language, label);
      })
      .catch((error) => {
        console.warn("The code editor did not start, so a plain text box is shown.", error);
        if (!left) setFailed(true);
      });
    return () => {
      left = true;
      dispose?.();
    };
  }, [language, label]);

  if (failed) {
    return (
      <textarea
        aria-label={label}
        className="h-80 w-full rounded-panel border border-line bg-panel p-3 font-mono"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }
  return (
    <>
      <div ref={host} className="h-72 border border-line" />
      <p className={HINT_STYLE}>{HINT}</p>
    </>
  );
}

const HINT = "Tab indents. Press Escape, then Tab, to leave the editor.";
const HINT_STYLE = "mt-1 text-sm text-ink-muted";

/** Holds the editor's room while the code is opened, so nothing below moves when it arrives. */
export function EditorPlaceholder() {
  return (
    <>
      <p className="h-72">Opening your code…</p>
      <p className={`${HINT_STYLE} invisible`}>{HINT}</p>
    </>
  );
}
