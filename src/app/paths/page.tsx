import type { Metadata } from "next";
import Link from "next/link";
import { getOutline } from "@/features/content/courses";
import { PathList } from "@/features/paths/PathList";

export const metadata: Metadata = { title: "Paths" };

export default async function PathsPage() {
  return (
    <>
      <h1 className="text-4xl font-bold">Paths</h1>
      <p className="mt-3 max-w-prose">
        A path is an order to take courses in. A course counts in every path that includes it.{" "}
        <Link href="/quiz/" className="inline-flex min-h-11 items-center text-accent underline">
          Take the start quiz
        </Link>
      </p>
      <PathList outline={await getOutline()} />
    </>
  );
}
