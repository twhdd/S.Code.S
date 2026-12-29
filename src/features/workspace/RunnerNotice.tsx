"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { allowCompiler, type Choice } from "../../runner/choice";
import type { Language } from "../../runner/protocol";
import { recheckRunner } from "./runner";

const MSYS2 = "https://www.msys2.org";

type Props = {
  language: Language;
  /** Null until the launcher has been asked; nothing shows when there is no launcher at all. */
  choice: Choice | null;
  onChange: (choice: Choice) => void;
};

/** Says which runner this language uses, and how to get the PC's compiler when there is none. */
export function RunnerNotice({ language, choice, onChange }: Props) {
  const [error, setError] = useState("");
  const compiler = choice?.compiler;
  if (!choice || !compiler) return null;

  async function allow() {
    try {
      await allowCompiler(language);
      setError("");
      onChange(await recheckRunner(language));
    } catch (failure) {
      setError((failure as Error).message);
    }
  }
  const check = async () => onChange(await recheckRunner(language));

  return (
    <section aria-label="Where your code runs" className="mt-3 rounded-panel border border-line p-3 text-sm">
      {choice.via === "native" && <p>Your code runs with GCC {compiler.version} on this PC.</p>}
      {choice.via === "browser" && compiler.found && compiler.needsAgreement && (
        <>
          <p>
            GCC {compiler.version} was found at {compiler.path}. To run with it, let S.Code.S read everything inside{" "}
            {compiler.folder}. That permission stays after S.Code.S closes, until you remove it. Until you allow it,
            your code runs in the browser.
          </p>
          <Button className="mt-2" onClick={allow}>
            Allow and use GCC
          </Button>
        </>
      )}
      {choice.via === "browser" && compiler.found && !compiler.needsAgreement && (
        <>
          <p>Your code runs in the browser: {compiler.reason ?? "the PC's GCC cannot be used."}</p>
          <Button variant="quiet" className="mt-2" onClick={check}>
            Check again
          </Button>
        </>
      )}
      {choice.via === "browser" && !compiler.found && (
        <>
          <p>Your code runs in the browser. To use the GCC compiler on this PC, install it:</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>
              Install MSYS2 from{" "}
              <a href={MSYS2} className="font-bold text-accent underline" rel="noreferrer">
                msys2.org
              </a>{" "}
              and keep its default folder, C:\msys64.
            </li>
            <li>Open &quot;MSYS2 UCRT64&quot; from the Start menu.</li>
            <li>
              Type <code>pacman -S mingw-w64-ucrt-x86_64-gcc</code>, press Enter and answer yes.
            </li>
            <li>Come back here and press Check again.</li>
          </ol>
          {compiler.reason && <p className="mt-2 text-ink-muted">{compiler.reason}</p>}
          <Button variant="quiet" className="mt-2" onClick={check}>
            Check again
          </Button>
        </>
      )}
      {error && (
        <p role="alert" className="mt-2 font-bold text-fail">
          {error}
        </p>
      )}
    </section>
  );
}
