import Link from "next/link";

/** Opens beside the lesson, so that neither the code nor the place in the text is left. */
export function CheatSheetLink({ course }: { course: string }) {
  return (
    <Link
      href={`/courses/${course}/cheatsheet/`}
      target="_blank"
      className="ml-3 inline-flex min-h-11 items-center text-accent underline"
    >
      Cheat sheet
    </Link>
  );
}
