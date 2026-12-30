import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/features/theme/ThemeToggle";
import { APP_NAME } from "@/lib/app";

const NAV_LINKS = [
  ["/", "Home", "M3 10.5 12 3l9 7.5M5 9v11h14V9M10 20v-6h4v6"],
  ["/courses/", "Courses", "M12 4 2 9l10 5 10-5-10-5ZM6 11v5c3 3 9 3 12 0v-5M22 9v6"],
  ["/paths/", "Paths", "M6 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm12-14a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM9 19h8a3.5 3.5 0 0 0 0-7H7a3.5 3.5 0 0 1 0-7h8"],
  ["/progress/", "Progress", "M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4a3 3 0 0 0 3 5M17 6h3a3 3 0 0 1-3 5M12 14v6M8 20h8"],
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-line print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center gap-3 font-display text-xl font-bold">
          <span className="rounded-panel bg-[#fbf5e6] px-2 py-1">
            {/* Black on white art: multiply turns the white into the cream behind it, in both themes. */}
            <Image src="/logo.png" alt="" width={60} height={36} className="mix-blend-multiply" priority />
          </span>
          {APP_NAME}
        </Link>
        {/* On a phone the links get their own row, under the name and the theme button. */}
        <nav aria-label="Main" className="ml-auto flex max-sm:order-last max-sm:-ml-3 max-sm:w-full max-sm:justify-between">
          {NAV_LINKS.map(([href, label, icon]) => (
            <Link key={href} href={href} aria-label={label} title={label} className="flex min-h-11 min-w-11 shrink-0 flex-col items-center justify-center text-[color:light-dark(#b35c0a,#ee8f2f)] hover:text-[color:light-dark(#9c3a10,#f5ad3d)]">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d={icon} />
              </svg>
              {/* A phone has no hover to show the title, so the name is printed under the icon. */}
              <span className="hidden text-sm font-bold text-ink max-sm:block">{label}</span>
            </Link>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
