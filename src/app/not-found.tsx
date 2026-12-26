import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1 className="text-4xl font-bold">This page does not exist</h1>
      <p className="mt-4">The address may be mistyped, or the page may have moved.</p>
      <p className="mt-6">
        <Link href="/" className="font-bold text-accent underline underline-offset-4">
          Go to the home page
        </Link>
      </p>
    </>
  );
}
