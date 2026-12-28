import "@fontsource-variable/bricolage-grotesque/standard.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource/commit-mono/400.css";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { THEME_SCRIPT } from "@/features/theme/theme";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/app";

export const metadata: Metadata = {
  title: { default: `${APP_NAME}: learn to program`, template: `%s | ${APP_NAME}` },
  description: APP_DESCRIPTION,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-panel focus:px-4 focus:py-3"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-12 outline-none sm:px-6 md:py-16">
          {children}
        </main>
        <footer className="mx-auto flex max-w-6xl flex-wrap gap-x-6 px-4 pb-4 text-sm sm:px-6 print:hidden">
          {/* Plain links: the notices are text files, not pages of the app. */}
          <a href="/licenses/third-party.txt" className="inline-flex min-h-11 items-center underline">
            Licence notices
          </a>
          <a href="/licenses/cpp.txt" className="inline-flex min-h-11 items-center underline">
            C++ compiler notices
          </a>
          <a href="/licenses/dotnet.txt" className="inline-flex min-h-11 items-center underline">
            .NET notices
          </a>
        </footer>
      </body>
    </html>
  );
}
