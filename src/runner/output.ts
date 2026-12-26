import type { Stream } from "./protocol";

export const OUTPUT_LIMIT = 64 * 1024;

/** Collects both streams and keeps the first 64 KB of what is written. */
export function createOutput() {
  const text = { stdout: "", stderr: "" };
  let size = 0;
  let truncated = false;

  return {
    /** Returns the part that was kept. */
    write(stream: Stream, chunk: string): string {
      const kept = chunk.slice(0, OUTPUT_LIMIT - size);
      if (kept.length < chunk.length) truncated = true;
      size += kept.length;
      text[stream] += kept;
      return kept;
    },
    read: () => ({ ...text, truncated }),
  };
}
