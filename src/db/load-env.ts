// Loads the same .env files as Next.js, for scripts that run outside it.
// Import this before anything that reads process.env.

import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
