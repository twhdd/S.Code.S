import Link from "next/link";
import { ThemeToggle } from "@/features/theme/ThemeToggle";
import { APP_NAME } from "@/lib/app";

function PatchMark() {
  return (
    <svg viewBox="0 0 36 24" width="36" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <circle cx="6" cy="7" r="4" />
      <circle cx="30" cy="7" r="4" />
      <path d="M6 11c0 13 24 13 24 0" className="text-accent" stroke="currentColor" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-line print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center gap-3 font-display text-xl font-bold">
          <PatchMark />
          {APP_NAME}
        </Link>
        {/* On a phone the links get their own row, under the name and the theme button. */}
        <nav aria-label="Main" className="ml-auto flex max-sm:order-last max-sm:-ml-3 max-sm:w-full">
          {[
            ["/courses/", "Courses"],
            ["/paths/", "Paths"],
            ["/progress/", "Progress"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="flex min-h-11 items-center px-3 underline">
              {label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
