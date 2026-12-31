import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";

async function SessionCheck() {
  if (await auth.api.getSession({ headers: await headers() })) {
    redirect("/account");
  }
  return null;
}

/** For sign-in and sign-up. The form stays static; the check streams in. */
export function RedirectIfSignedIn() {
  return (
    <Suspense fallback={null}>
      <SessionCheck />
    </Suspense>
  );
}
