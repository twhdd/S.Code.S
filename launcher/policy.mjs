/**
 * The content security policy for the runner frame, shared by the launcher (header)
 * and the frame itself (meta tag, for hosts that cannot send headers).
 *
 * `base` is the absolute address of the runner folder. 'self' is useless here:
 * inside a sandboxed frame it matches nothing in Chromium and WebKit.
 * The unsafe-* sources are deliberate: running the learner's code is the point.
 */
export function runnerPolicy(base) {
  return [
    "default-src 'none'",
    // data: is how Pyodide detects that it is in a classic worker.
    `script-src ${base} blob: data: 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'`,
    "worker-src blob:",
    `connect-src ${base}`,
    "style-src 'unsafe-inline'",
    "img-src data: blob:",
    "frame-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
  ].join("; ");
}
