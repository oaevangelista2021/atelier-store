import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "@/db";

// Reads BETTER_AUTH_SECRET and BETTER_AUTH_URL from the environment.
// No sign-in methods are enabled yet.
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg" }),
});
