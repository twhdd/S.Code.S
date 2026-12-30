/** Which runner a language uses: the PC's own compiler through the launcher, or the browser. */
import type { Language } from "./protocol";

/** What the launcher says about one compiler. Fields appear only when they apply. */
export type CompilerInfo = {
  language: string;
  found: boolean;
  usable: boolean;
  needsAgreement?: boolean;
  /** The sandbox holds a permission on a folder of this compiler, from this launch or an earlier one. */
  granted?: boolean;
  version?: string;
  path?: string;
  /** The folder the sandbox would be allowed to read, once the learner agrees. */
  folder?: string;
  reason?: string;
};

/** Languages with a native runner. */
export const NATIVE_LANGUAGES: Language[] = ["cpp", "csharp", "java", "c"];

/** Languages with no browser runner: without the PC's compiler they cannot run at all. */
export const NATIVE_ONLY: Language[] = ["java"];

/** Whether the learner's code can run now: a native-only language needs the PC's compiler usable. */
export const canRunHere = (language: Language, choice: Choice | null) =>
  !NATIVE_ONLY.includes(language) || choice?.via === "native";

/** `compiler` is absent when there is no launcher to ask: the dev server or a static host. */
export type Choice = { via: "native"; compiler: CompilerInfo } | { via: "browser"; compiler?: CompilerInfo };

type Send = (url: string, init?: RequestInit) => Promise<Response>;

const POST = (body: object): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

/** Looking for compilers runs programs on the PC, so it is given time, but not for ever. */
const COMPILERS_LIMIT_MS = 30_000;

/** The launcher's compilers, or null when no launcher answers in time. */
export async function fetchCompilers(send: Send = fetch): Promise<CompilerInfo[] | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("The launcher did not answer.")), COMPILERS_LIMIT_MS);
  });
  try {
    const response = await Promise.race([send("/api/compilers"), limit]);
    if (!response.ok) return null;
    const body = (await response.json()) as { compilers?: CompilerInfo[] };
    return Array.isArray(body.compilers) ? body.compilers : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Native when the launcher has this language's compiler usable; otherwise the browser, with why. */
export async function chooseRunner(language: Language, send: Send = fetch): Promise<Choice> {
  if (!NATIVE_LANGUAGES.includes(language)) return { via: "browser" };
  const list = await fetchCompilers(send);
  if (!list) return { via: "browser" };
  const compiler = list.find((entry) => entry.language === language);
  if (compiler?.usable) return { via: "native", compiler };
  return { via: "browser", ...(compiler ? { compiler } : {}) };
}

async function tell(url: string, language: Language, send: Send, failure: string): Promise<void> {
  const response = await send(url, POST({ language }));
  if (response.ok) return;
  const body = (await response.json().catch(() => ({}))) as { message?: string };
  throw new Error(body.message ?? failure);
}

/** The learner agreed: the launcher may now read this language's compiler folder. */
export const allowCompiler = (language: Language, send: Send = fetch) =>
  tell("/api/allow", language, send, "The compiler could not be allowed.");

/** The learner took it back: the launcher forgets the agreement and removes the folder permission. */
export const revokeCompiler = (language: Language, send: Send = fetch) =>
  tell("/api/revoke", language, send, "The permission could not be removed.");
