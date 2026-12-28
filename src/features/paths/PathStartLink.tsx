import Link from "next/link";
import type { LessonRecord } from "../../storage/schema";
import { pathProgress, pathStart, type Outline, type Path } from "./paths";

const BUTTON = "inline-flex min-h-11 items-center rounded-panel bg-accent px-4 font-bold text-on-accent";

/** The next lesson of a path, or what to do when it has none. */
export function PathStartLink({ path, outline, lessons }: { path: Path; outline: Outline; lessons: LessonRecord[] }) {
  const next = pathStart(path, outline, lessons);
  if (!next) return <p className="text-sm">You have passed every lesson written for this path so far.</p>;
  return (
    <Link href={next.href} className={BUTTON}>
      {pathProgress(path, outline, lessons).passed > 0 ? "Continue" : "Start"}: {next.title}
    </Link>
  );
}
