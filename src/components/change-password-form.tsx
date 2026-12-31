"use client";

import { useState } from "react";
import { Field } from "@/components/field";
import { authClient } from "@/lib/auth-client";

export function ChangePasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    setError(null);
    setDone(false);
    setPending(true);

    try {
      const { error } = await authClient.changePassword({
        currentPassword: String(form.get("currentPassword")),
        newPassword: String(form.get("newPassword")),
        // Anyone else signed in with the old password is signed out.
        revokeOtherSessions: true,
      });
      if (!error) {
        element.reset();
        setDone(true);
      } else {
        setError(
          error.status === 429
            ? "Too many attempts. Wait a few seconds and try again."
            : error.status === 401
              ? "You've been signed out. Sign in again to change your password."
              : error.code === "INVALID_PASSWORD"
                ? "Your current password isn't right."
                : error.status >= 500 || !error.message
                  ? "Something went wrong on our side. Try again shortly."
                  : error.message,
        );
      }
    } catch {
      setError("We couldn't reach the store. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    <form method="post" onSubmit={submit} className="flex flex-col gap-4">
      <Field
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
      />
      <Field
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        hint="At least 8 characters. Changing it signs you out on other devices."
      />
      <p role="alert" className="text-caption text-critical empty:hidden">
        {error}
      </p>
      <p role="status" className="text-caption empty:hidden">
        {done && "Your password has been changed."}
      </p>
      <button type="submit" className="btn btn-outline btn-block" disabled={pending}>
        {pending ? "Changing password…" : "Change password"}
      </button>
    </form>
  );
}
