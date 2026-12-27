import type { Command } from "@yowasp/clang";
import { createCpp, type StandardHeaders } from "../adapters/cpp";
import { serve } from "./serve";

declare const BASE: string;

serve(async () => {
  const url = `${BASE}cpp/bundle.js`;
  const { runLLVM: toolchain }: { runLLVM: Command } = await import(url);
  // Without a callback the toolchain logs its download progress.
  const fetchProgress = () => {};
  const runLLVM: Command = (args, files, options) => toolchain(args, files, { fetchProgress, ...options });

  const fetchFile = async (name: string) => {
    const response = await fetch(`${BASE}cpp/${name}`);
    if (!response.ok) throw new Error(`Could not load ${name}.`);
    return new Uint8Array(await response.arrayBuffer());
  };
  const [allH, allPch] = await Promise.all([fetchFile("all.h"), fetchFile("all.pch")]);
  const headers: StandardHeaders = { "all.h": allH, "all.pch": allPch };
  // With no arguments it only fetches the compiler, so that counts as loading and not as compiling.
  await runLLVM();
  return createCpp(runLLVM, headers);
});
