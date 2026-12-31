import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell-narrow flex flex-col items-center gap-6 py-24 text-center">
      <h1 className="text-heading">We couldn&apos;t find that page</h1>
      <Link href="/new-arrivals" className="btn btn-solid">
        Shop new in
      </Link>
    </main>
  );
}
