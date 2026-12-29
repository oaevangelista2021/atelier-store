import { drizzle } from "drizzle-orm/neon-serverless";

import * as schema from "./schema";

// WebSocket driver rather than neon-http, so that interactive transactions work.
export const db = drizzle(process.env.DATABASE_URL!, { schema });
