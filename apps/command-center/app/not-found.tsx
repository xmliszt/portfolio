import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-y-3 p-3">
      <h1 className="text-sm font-bold">Page not found</h1>
      <Link href="/" className="text-primary underline">
        Back to overview
      </Link>
    </main>
  );
}
