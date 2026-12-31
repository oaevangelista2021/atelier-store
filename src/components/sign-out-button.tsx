"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const [state, setState] = useState<"idle" | "pending" | "failed">("idle");

  async function signOut() {
    setState("pending");
    try {
      const { error } = await authClient.signOut();
      if (!error) {
        // A full load drops any account page kept in memory.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- deliberate full load
        window.location.assign("/sign-in");
        return;
      }
    } catch {
      // Shown below.
    }
    setState("failed");
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        className="btn btn-outline btn-block"
        disabled={state === "pending"}
        onClick={signOut}
      >
        Sign out
      </button>
      <p role="alert" className="text-caption text-critical empty:hidden">
        {state === "failed" && "You're still signed in. Try signing out again."}
      </p>
    </div>
  );
}
