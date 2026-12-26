"use client";

import { useState } from "react";
import { STARTING_PATTERN, patternToCode, patternToOutput, togglePad } from "./pattern";

const PRINT_LINE = 'print("Taps:", sum(pads))';

export function PadDemo() {
  const [pattern, setPattern] = useState(STARTING_PATTERN);

  return (
    <section aria-labelledby="pad-demo-title" className="rounded-panel border border-line bg-panel">
      <h2 id="pad-demo-title" className="border-b border-line px-4 py-3 font-sans text-base font-bold">
        Press a pad and watch the code change
      </h2>
      <div role="group" aria-label="Eight step pads" className="grid grid-cols-4 gap-2 p-4 sm:grid-cols-8">
        {pattern.map((isOn, index) => (
          <button
            key={index}
            type="button"
            aria-pressed={isOn}
            aria-label={`Pad ${index + 1}`}
            onClick={() => setPattern((current) => togglePad(current, index))}
            className="group flex h-18 flex-col items-center justify-center gap-2 rounded-panel border border-line transition-colors duration-100 hover:border-ink aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
          >
            <span
              aria-hidden="true"
              className="size-4 rounded-full border-2 border-current group-aria-pressed:bg-current"
            />
            <span className="font-mono text-sm leading-none">{index + 1}</span>
          </button>
        ))}
      </div>
      <pre className="overflow-x-auto border-t border-line px-4 py-3 font-mono text-sm leading-7" tabIndex={0} aria-label="Python code">
        <code>
          <span data-testid="pad-code">{patternToCode(pattern)}</span>
          {"\n"}
          {PRINT_LINE}
        </code>
      </pre>
      <p className="border-t border-line px-4 py-3 text-sm">
        <span className="text-ink-muted">Prints </span>
        <output data-testid="pad-output" className="font-mono">
          {patternToOutput(pattern)}
        </output>
      </p>
    </section>
  );
}
