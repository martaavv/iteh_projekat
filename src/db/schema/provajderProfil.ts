
import {
  pgTable,
  bigint,
  varchar,
  text,
  boolean,
  foreignKey,
  timestamp,
} from "drizzle-orm/pg-core";

import { users } from "./korisnici";
import { sql } from "drizzle-orm";

export const providerProfiles = pgTable("profil_provajdera", {
  id: bigint("id", { mode: "number" })
    .primaryKey()
    .generatedAlwaysAsIdentity(),

  userId: bigint("korisnik_id", { mode: "number" })
    .notNull()
    .unique(),

  displayName: varchar("name", { length: 150 }).notNull(),

  description: text("opis"),

  

  location: varchar("adresa", { length: 255 }),
  created: timestamp("kreirano", { mode: "string" })
    .default(sql`CURRENT_TIMESTAMP`),


  verified: boolean("verified").default(false),

  providerType: varchar("provajder_tip", { length: 20 }),
}, (table) => [
  foreignKey({
    columns: [table.userId],
    foreignColumns: [users.id],
    name: "profil_provajdera_korisnik_id_fkey",
  }).onDelete("cascade"),
]);
