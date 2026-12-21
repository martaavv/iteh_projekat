import { pgTable, unique, check, bigint, varchar, timestamp, foreignKey, text, numeric, integer, boolean, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const bookingStatus = pgEnum("booking_status", ['NA CEKANJU', 'POTVRDJENO', 'OTKAZANO', 'ZAVRSENO'])
export const tipProvajdera = pgEnum("tip_provajdera", ['SAMOSTALAC', 'USLUZNO PREDUZECE'])
export const ulogaKorisnika = pgEnum("uloga_korisnika", ['KORISNIK', 'SAMOSTALAC', 'USLUZNO PREDUZECE'])


export const korisnici = pgTable("korisnici", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "korisnici_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	email: varchar({ length: 150 }).notNull(),
	passwordHash: varchar("password_hash", { length: 255 }).notNull(),
	role: varchar({ length: 20 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	unique("korisnici_email_key").on(table.email),
	check("korisnici_role_check", sql`(role)::text = ANY ((ARRAY['KORISNIK'::character varying, 'SAMOSTALAC'::character varying, 'USLUZNO PREDUZECE'::character varying])::text[])`),
]);

export const profilProvajdera = pgTable("profil_provajdera", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "profil_provajdera_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	korisnikId: bigint("korisnik_id", { mode: "number" }).notNull(),
	provajderTip: varchar("provajder_tip", { length: 20 }).notNull(),
	name: varchar({ length: 150 }).notNull(),
	opis: text(),
	adresa: varchar({ length: 255 }),
	grad: varchar({ length: 100 }),
	kreirano: timestamp({ mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	foreignKey({
			columns: [table.korisnikId],
			foreignColumns: [korisnici.id],
			name: "profil_provajdera_korisnik_id_fkey"
		}).onDelete("cascade"),
	unique("profil_provajdera_korisnik_id_key").on(table.korisnikId),
	check("profil_provajdera_provajder_tip_check", sql`(provajder_tip)::text = ANY ((ARRAY['SAMOSTALAC'::character varying, 'USLUZNO PREDUZECE'::character varying])::text[])`),
]);

export const servisi = pgTable("servisi", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "servisi_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	providerProfileId: bigint("provider_profile_id", { mode: "number" }).notNull(),
	name: varchar({ length: 150 }).notNull(),
	opis: text(),
	cena: numeric({ precision: 10, scale:  2 }).notNull(),
	durationMinutes: integer("duration_minutes").notNull(),
	kategorija: varchar({ length: 100 }),
	jeAktivan: boolean("je_aktivan").default(true),
}, (table) => [
	foreignKey({
			columns: [table.providerProfileId],
			foreignColumns: [profilProvajdera.id],
			name: "servisi_provider_profile_id_fkey"
		}).onDelete("cascade"),
	unique("servisi_id_provider_profile_id_key").on(table.providerProfileId, table.id),
	check("servisi_cena_check", sql`cena >= (0)::numeric`),
	check("servisi_duration_minutes_check", sql`duration_minutes > 0`),
]);

export const zaposleni = pgTable("zaposleni", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "zaposleni_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	providerProfileId: bigint("provider_profile_id", { mode: "number" }).notNull(),
	ime: varchar({ length: 100 }).notNull(),
	prezime: varchar({ length: 100 }).notNull(),
	email: varchar({ length: 150 }),
	telefon: varchar({ length: 30 }),
	active: boolean("active").default(true).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.providerProfileId],
			foreignColumns: [profilProvajdera.id],
			name: "zaposleni_provider_profile_id_fkey"
		}).onDelete("cascade"),
	unique("zaposleni_id_provider_profile_id_key").on(table.providerProfileId, table.id),
]);

export const dostupnost = pgTable("dostupnost", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "dostupnost_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	providerProfileId: bigint("provider_profile_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	zaposleniId: bigint("zaposleni_id", { mode: "number" }),
	pocetak: timestamp({ mode: 'string' }).notNull(),
	kraj: timestamp({ mode: 'string' }).notNull(),
	jeDostupno: boolean("je_dostupno").default(true),
}, (table) => [
	foreignKey({
			columns: [table.providerProfileId],
			foreignColumns: [profilProvajdera.id],
			name: "dostupnost_provider_profile_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.providerProfileId, table.zaposleniId],
			foreignColumns: [zaposleni.providerProfileId, zaposleni.id],
			name: "dostupnost_zaposleni_id_provider_profile_id_fkey"
		}),
	unique("dostupnost_id_provider_profile_id_key").on(table.providerProfileId, table.id),
	check("dostupnost_check", sql`kraj > pocetak`),
]);

export const bookings = pgTable("bookings", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "bookings_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	korisnikId: bigint("korisnik_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	servisId: bigint("servis_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	providerProfileId: bigint("provider_profile_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	dostupnostId: bigint("dostupnost_id", { mode: "number" }).notNull(),
	status: varchar({ length: 20 }).default('NA CEKANJU').notNull(),
	totalPrice: numeric("total_price", { precision: 10, scale:  2 }).notNull(),
	note: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	foreignKey({
			columns: [table.korisnikId],
			foreignColumns: [korisnici.id],
			name: "bookings_korisnik_id_fkey"
		}),
	foreignKey({
			columns: [table.providerProfileId, table.servisId],
			foreignColumns: [servisi.providerProfileId, servisi.id],
			name: "bookings_servis_id_provider_profile_id_fkey"
		}),
	foreignKey({
			columns: [table.providerProfileId, table.dostupnostId],
			foreignColumns: [dostupnost.providerProfileId, dostupnost.id],
			name: "bookings_dostupnost_id_provider_profile_id_fkey"
		}),
	unique("bookings_id_korisnik_id_key").on(table.korisnikId, table.id),
	check("bookings_status_check", sql`(status)::text = ANY ((ARRAY['NA CEKANJU'::character varying, 'POTVRDJENO'::character varying, 'OTKAZANO'::character varying, 'ZAVRSENO'::character varying])::text[])`),
	check("bookings_total_price_check", sql`total_price >= (0)::numeric`),
]);

export const ocene = pgTable("ocene", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "ocene_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	bookingId: bigint("booking_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	korisnikId: bigint("korisnik_id", { mode: "number" }).notNull(),
	rating: integer().notNull(),
	comment: text(),
	kreirano: timestamp({ mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	foreignKey({
			columns: [table.korisnikId, table.bookingId],
			foreignColumns: [bookings.korisnikId, bookings.id],
			name: "ocene_booking_id_korisnik_id_fkey"
		}).onDelete("cascade"),
	unique("ocene_booking_id_key").on(table.bookingId),
	check("ocene_rating_check", sql`(rating >= 1) AND (rating <= 5)`),
]);
