/** The messages and results passed between the app, the runner frame and its workers. */
export type Language = "python" | "javascript" | "sql" | "web" | "java" | "cpp" | "c" | "csharp";
/** The file a lesson's learner writes; for a web page, the first of several. */
export const mainFile = (language: Language) =>
  ({
    javascript: "main.js",
    sql: "query.sql",
    cpp: "main.cpp",
    c: "main.c",
    web: "index.html",
    csharp: "Program.cs",
    java: "Main.java",
  })[language as Exclude<Language, "python">] ?? "main.py";

export type Files = Record<string, string>;

export type DomQuery = { selector: string; attribute?: string; style?: string };

export type Job = {
  language: Language;
  files: Files;
  stdin: string;
  /** Call this function after the program and return its value. */
  call?: { function: string; args: unknown[] };
  /** List the constructs the source uses instead of running it. */
  inspect?: boolean;
  /** Web only: what to read from the page once it has loaded. */
  query?: DomQuery[];
};

export type Diagnostic = {
  file: string;
  line: number;
  column?: number;
  severity: "error" | "warning";
  message: string;
};

export type Table = { columns: string[]; rows: unknown[][] };

export type Stream = "stdout" | "stderr";
export type Write = (stream: Stream, text: string) => void;

export type Outcome = {
  status: "ok" | "compile-error" | "error" | "timeout";
  diagnostics: Diagnostic[];
  tables?: Table[];
  value?: unknown;
  constructs?: string[];
  truncated?: boolean;
  /** The language's runtime is gone, so the worker must be replaced. */
  restart?: boolean;
};

export type RunResult = Omit<Outcome, "status"> & {
  status: Outcome["status"] | "stopped";
  stdout: string;
  stderr: string;
  truncated: boolean;
  durationMs: number;
};

/** compiles: the adapter builds the program first, so the app can offer a compile stage. */
export type Adapter = {
  compiles?: boolean;
  execute(job: Job, write: Write, started?: () => void): Promise<Outcome>;
};

export type WorkerMessage =
  | { type: "ready" }
  | { type: "load-failed"; message: string }
  /** Sent by a language that compiles first, which gets its own time limit. */
  | { type: "compiling" }
  | { type: "running" }
  | { type: "out"; stream: Stream; text: string }
  /** Sent once, at once: a program that times out never reports its outcome. */
  | { type: "truncated" }
  | { type: "done"; outcome: Outcome };
