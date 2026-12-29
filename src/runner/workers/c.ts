import type { Command } from "@yowasp/clang";
import { createC } from "../adapters/cpp";
import { serve } from "./serve";

declare const BASE: string;

// The C compiler is the clang bundle C++ uses. C needs no standard headers, so none are fetched.
serve(async () => {
  const url = `${BASE}cpp/bundle.js`;
  const { runLLVM: toolchain }: { runLLVM: Command } = await import(url);
  // Without a callback the toolchain logs its download progress.
  const fetchProgress = () => {};
  const runLLVM: Command = (args, files, options) => toolchain(args, files, { fetchProgress, ...options });

  // With no arguments it only fetches the compiler, so that counts as loading and not as compiling.
  await runLLVM();
  return createC(runLLVM);
});
