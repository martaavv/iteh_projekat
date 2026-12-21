
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import * as relations from "./relations";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL nije podešen.");
}

const pool = new Pool({
  connectionString,
});

export const db = drizzle(pool, {
  schema: {
    ...schema,
    ...relations,
  },
});
