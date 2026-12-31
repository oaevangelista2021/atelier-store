import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ChangePasswordForm } from "@/components/change-password-form";
import { SignOutButton } from "@/components/sign-out-button";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Your account | Atelier",
};

const memberSince = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function AccountPage() {
  return (
    <main className="shell-narrow flex flex-col gap-8 py-16">
      <h1 className="text-heading">Your account</h1>
      {/* The session is per visitor, so it streams in behind the boundary. */}
      <Suspense
        fallback={
          <p role="status" className="min-h-96 text-caption text-muted">
            Loading your account
          </p>
        }
      >
        <AccountOverview />
      </Suspense>
    </main>
  );
}

async function AccountOverview() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const { name, email, createdAt } = session.user;
  const profile = [
    ["Name", name],
    ["Email", email],
    ["Member since", memberSince.format(createdAt)],
  ];

  return (
    <>
      <section aria-labelledby="profile-title">
        <h2 id="profile-title" className="pb-3 text-title">
          Profile
        </h2>
        <dl className="border-t border-line text-caption">
          {profile.map(([term, value]) => (
            <div key={term} className="flex justify-between gap-6 border-b border-line py-4">
              <dt className="text-muted">{term}</dt>
              <dd className="min-w-0 wrap-anywhere text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="shopping-title" className="flex flex-col gap-2">
        <h2 id="shopping-title" className="text-title">
          Shopping
        </h2>
        <p className="text-caption text-muted">
          Orders aren&apos;t available yet. Your cart is saved in this browser.
        </p>
        <ul className="flex gap-6 text-caption">
          <li>
            <Link href="/cart" className="link inline-block py-3">
              View cart
            </Link>
          </li>
          <li>
            <Link href="/new-arrivals" className="link inline-block py-3">
              Shop new in
            </Link>
          </li>
        </ul>
      </section>

      <section aria-labelledby="password-title" className="flex flex-col gap-3">
        <h2 id="password-title" className="text-title">
          Password
        </h2>
        <ChangePasswordForm />
      </section>

      <SignOutButton />
    </>
  );
}
