"use client";

import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/Button";
import { allowCompiler, type Choice, revokeCompiler } from "../../runner/choice";
import type { Language } from "../../runner/protocol";
import { recheckRunner } from "./runner";

const MSYS2 = "https://www.msys2.org";
const DOTNET = "https://dotnet.microsoft.com/en-us/download/dotnet/10.0";
const TEMURIN = "https://adoptium.net/temurin/releases/?version=25";

const download = (href: string, text: string) => (
  <a href={href} className="font-bold text-accent underline" rel="noreferrer">
    {text}
  </a>
);

/** GCC for C and C++, which read the same folder, so the same wording and steps. */
const GCC = {
  name: "GCC",
  wanted: "the GCC compiler",
  browser: true,
  grant: (folder: string) =>
    `let S.Code.S read everything inside ${folder}. That permission stays after S.Code.S closes, until you remove it here.`,
  steps: (
    <>
      <li>
        Install MSYS2 from {download(MSYS2, "msys2.org")} and keep its default folder, C:\msys64.
      </li>
      <li>Open &quot;MSYS2 UCRT64&quot; from the Start menu.</li>
      <li>
        Type <code>pacman -S mingw-w64-ucrt-x86_64-gcc</code>, press Enter and answer yes.
      </li>
    </>
  ),
};

/**
 * What differs between the compilers: its name, what agreeing means and how to get it. `browser` says
 * whether the language still runs in the browser without the PC's compiler; Java has no browser runner.
 */
const COMPILERS: Partial<
  Record<Language, { name: string; wanted: string; browser: boolean; grant: (folder: string) => string; steps: ReactNode }>
> = {
  cpp: GCC,
  c: GCC,
  csharp: {
    name: ".NET",
    wanted: ".NET 10",
    browser: true,
    grant: (folder) =>
      `let your programs read everything inside ${folder}. Where Windows does not already allow that, S.Code.S adds a permission that stays until you remove it here.`,
    steps: <li>Install .NET 10 from {download(DOTNET, "Microsoft's download page")} and keep its default folder.</li>,
  },
  java: {
    name: "Java",
    wanted: "a JDK 17 or later",
    browser: false,
    grant: (folder) =>
      `let S.Code.S read everything inside ${folder}. That permission stays after S.Code.S closes, until you remove it here.`,
    steps: (
      <li>
        Install a JDK 17 or later, such as Temurin 25 from {download(TEMURIN, "adoptium.net")}, and keep its default folder.
      </li>
    ),
  },
};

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
  const tool = COMPILERS[language];
  if (!choice || !tool) return null;
  if (!compiler) {
    // No launcher answered. A language with no browser runner cannot run anywhere else, so it says why.
    if (tool.browser) return null;
    return (
      <section aria-label="Where your code runs" className="mt-3 rounded-panel border border-line p-3 text-sm">
        <p>{`Your code cannot run here. ${tool.name} runs only when S.Code.S is started on a PC with ${tool.wanted} installed.`}</p>
      </section>
    );
  }
  const notRunning = tool.browser ? "Your code runs in the browser" : "Your code cannot run here";
  const untilAllow = tool.browser ? "your code runs in the browser" : "your code cannot run";

  async function change(act: typeof allowCompiler) {
    try {
      await act(language);
      setError("");
      onChange(await recheckRunner(language));
    } catch (failure) {
      setError((failure as Error).message);
    }
  }
  const check = async () => onChange(await recheckRunner(language));

  return (
    <section aria-label="Where your code runs" className="mt-3 rounded-panel border border-line p-3 text-sm">
      {choice.via === "native" && <p>{`Your code runs with ${tool.name} ${compiler.version} on this PC.`}</p>}
      {choice.via === "browser" && compiler.found && compiler.needsAgreement && (
        <>
          <p>
            {`${tool.name} ${compiler.version} was found at ${compiler.path}. To run with it, ${tool.grant(compiler.folder ?? "")} Until you allow it, ${untilAllow}.`}
          </p>
          <Button className="mr-2 mt-2" onClick={() => change(allowCompiler)}>
            {`Allow and use ${tool.name}`}
          </Button>
        </>
      )}
      {choice.via === "browser" && compiler.found && !compiler.needsAgreement && (
        <>
          <p>{`${notRunning}: ${compiler.reason ?? `the PC's ${tool.name} cannot be used.`}`}</p>
          <Button variant="quiet" className="mr-2 mt-2" onClick={check}>
            Check again
          </Button>
        </>
      )}
      {choice.via === "browser" && !compiler.found && (
        <>
          <p>{`${notRunning}. To use ${tool.wanted} on this PC, install it:`}</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {tool.steps}
            <li>Come back here and press Check again.</li>
          </ol>
          {compiler.reason && <p className="mt-2 text-ink-muted">{compiler.reason}</p>}
          <Button variant="quiet" className="mr-2 mt-2" onClick={check}>
            Check again
          </Button>
        </>
      )}
      {(compiler.granted || choice.via === "native") && (
        <Button variant="quiet" className="mt-2" onClick={() => change(revokeCompiler)}>
          {compiler.granted ? "Remove permission" : `Stop using ${tool.name}`}
        </Button>
      )}
      {error && (
        <p role="alert" className="mt-2 font-bold text-fail">
          {error}
        </p>
      )}
    </section>
  );
}
