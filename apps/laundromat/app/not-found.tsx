import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center gap-y-4 text-center font-mono">
      <h1>Page not found</h1>
      <Link href="/" className="underline underline-offset-4">
        Back to laundro.cafe
      </Link>
    </main>
  );
}
