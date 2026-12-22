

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

  phone: varchar("phone", { length: 30 }),

  location: varchar("adresa", { length: 255 }),

  imageUrl: varchar("image_url", { length: 500 }),

  created: timestamp("kreirano", { mode: "string" })
    .default(sql`CURRENT_TIMESTAMP`),

  verified: boolean("verified").notNull().default(false),

  providerType: varchar("provajder_tip", { length: 20 }),
}, (table) => [
  foreignKey({
    columns: [table.userId],
    foreignColumns: [users.id],
    name: "profil_provajdera_korisnik_id_fkey",
  }).onDelete("cascade"),
]);
