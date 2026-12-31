import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "@/db";

// Better Auth only warns about a weak secret, and anyone who guesses it can
// forge tokens, so fail here instead. Length cannot prove a secret is random:
// generate one with `openssl rand -base64 32`.
const MIN_SECRET_LENGTH = 32;
const PUBLIC_DEFAULT_SECRET = "better-auth-secret-12345678901234567890";

function assertStrongSecrets() {
  const single = process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET;
  // Versioned secrets ("2:new,1:old") take precedence. A single secret set
  // alongside them is still used to decrypt older data, so check it as well.
  const versioned = process.env.BETTER_AUTH_SECRETS?.split(",").map((entry) =>
    entry.slice(entry.indexOf(":") + 1).trim(),
  );
  const secrets = versioned
    ? [...versioned, ...(single ? [single] : [])]
    : [single ?? ""];

  const isWeak = (secret: string) =>
    secret.length < MIN_SECRET_LENGTH || secret === PUBLIC_DEFAULT_SECRET;

  if (secrets.some(isWeak)) {
    throw new Error(
      `Missing or weak auth secret. Set BETTER_AUTH_SECRET to a random value of at least ${MIN_SECRET_LENGTH} characters (openssl rand -base64 32).`,
    );
  }
}

assertStrongSecrets();

// Reads the secret and BETTER_AUTH_URL from the environment.
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg" }),
  // No email verification or password reset yet: both need an email provider.
  emailAndPassword: { enabled: true },
});
