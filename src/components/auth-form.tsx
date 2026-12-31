"use client";

import Link from "next/link";
import { useState } from "react";
import { Field } from "@/components/field";
import { authClient } from "@/lib/auth-client";

const COPY = {
  "sign-in": {
    title: "Sign in",
    pending: "Signing in…",
    other: { text: "New to Atelier?", action: "Create an account", href: "/sign-up" },
  },
  "sign-up": {
    title: "Create an account",
    pending: "Creating account…",
    other: { text: "Already have an account?", action: "Sign in", href: "/sign-in" },
  },
};

export function AuthForm({ mode }: { mode: keyof typeof COPY }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { title, other, ...copy } = COPY[mode];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setError(null);
    setPending(true);

    try {
      const { error } =
        mode === "sign-up"
          ? await authClient.signUp.email({
              name: String(form.get("name")).trim(),
              email,
              password,
            })
          : await authClient.signIn.email({ email, password });
      if (!error) {
        // A full load, so nothing cached for a signed-out visitor is reused.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- deliberate full load
        window.location.assign("/account");
        return;
      }
      setError(
        error.status === 429
          ? "Too many attempts. Wait a few seconds and try again."
          : error.status >= 500 || !error.message
            ? "Something went wrong on our side. Try again shortly."
            : error.message,
      );
    } catch {
      setError("We couldn't reach the store. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    <div className="shell-narrow flex max-w-104 flex-col gap-6 py-16">
      <h1 className="text-heading">{title}</h1>
      <form method="post" onSubmit={submit} className="flex flex-col gap-4">
        {mode === "sign-up" && (
          <Field label="Name" name="name" autoComplete="name" />
        )}
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field
          label="Password"
          name="password"
          type="password"
          {...(mode === "sign-up"
            ? {
                autoComplete: "new-password",
                minLength: 8,
                maxLength: 128,
                hint: "At least 8 characters.",
              }
            : { autoComplete: "current-password" })}
        />
        <p role="alert" className="text-caption text-critical empty:hidden">
          {error}
        </p>
        <button type="submit" className="btn btn-solid btn-block" disabled={pending}>
          {pending ? copy.pending : title}
        </button>
      </form>
      <p className="text-caption text-muted">
        {other.text}{" "}
        <Link href={other.href} className="link inline-block py-2 text-ink">
          {other.action}
        </Link>
      </p>
    </div>
  );
}
