-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TYPE "public"."booking_status" AS ENUM('NA CEKANJU', 'POTVRDJENO', 'OTKAZANO', 'ZAVRSENO');--> statement-breakpoint
CREATE TYPE "public"."tip_provajdera" AS ENUM('SAMOSTALAC', 'USLUZNO PREDUZECE');--> statement-breakpoint
CREATE TYPE "public"."uloga_korisnika" AS ENUM('KORISNIK', 'SAMOSTALAC', 'USLUZNO PREDUZECE');--> statement-breakpoint
CREATE TABLE "korisnici" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "korisnici_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"email" varchar(150) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"role" varchar(20) NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT "korisnici_email_key" UNIQUE("email"),
	CONSTRAINT "korisnici_role_check" CHECK ((role)::text = ANY ((ARRAY['KORISNIK'::character varying, 'SAMOSTALAC'::character varying, 'USLUZNO PREDUZECE'::character varying])::text[]))
);
--> statement-breakpoint
CREATE TABLE "profil_provajdera" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "profil_provajdera_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"korisnik_id" bigint NOT NULL,
	"provajder_tip" varchar(20) NOT NULL,
	"name" varchar(150) NOT NULL,
	"opis" text,
	"adresa" varchar(255),
	"grad" varchar(100),
	"kreirano" timestamp DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT "profil_provajdera_korisnik_id_key" UNIQUE("korisnik_id"),
	CONSTRAINT "profil_provajdera_provajder_tip_check" CHECK ((provajder_tip)::text = ANY ((ARRAY['SAMOSTALAC'::character varying, 'USLUZNO PREDUZECE'::character varying])::text[]))
);
--> statement-breakpoint
CREATE TABLE "servisi" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "servisi_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"provider_profile_id" bigint NOT NULL,
	"name" varchar(150) NOT NULL,
	"opis" text,
	"cena" numeric(10, 2) NOT NULL,
	"duration_minutes" integer NOT NULL,
	"kategorija" varchar(100),
	"je_aktivan" boolean DEFAULT true,
	CONSTRAINT "servisi_id_provider_profile_id_key" UNIQUE("provider_profile_id","id"),
	CONSTRAINT "servisi_cena_check" CHECK (cena >= (0)::numeric),
	CONSTRAINT "servisi_duration_minutes_check" CHECK (duration_minutes > 0)
);
--> statement-breakpoint
CREATE TABLE "zaposleni" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "zaposleni_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"provider_profile_id" bigint NOT NULL,
	"ime" varchar(100) NOT NULL,
	"prezime" varchar(100) NOT NULL,
	"email" varchar(150),
	"telefon" varchar(30),
	CONSTRAINT "zaposleni_id_provider_profile_id_key" UNIQUE("provider_profile_id","id")
);
--> statement-breakpoint
CREATE TABLE "dostupnost" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "dostupnost_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"provider_profile_id" bigint NOT NULL,
	"zaposleni_id" bigint,
	"pocetak" timestamp NOT NULL,
	"kraj" timestamp NOT NULL,
	"je_dostupno" boolean DEFAULT true,
	CONSTRAINT "dostupnost_id_provider_profile_id_key" UNIQUE("provider_profile_id","id"),
	CONSTRAINT "dostupnost_check" CHECK (kraj > pocetak)
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "bookings_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"korisnik_id" bigint NOT NULL,
	"servis_id" bigint NOT NULL,
	"provider_profile_id" bigint NOT NULL,
	"dostupnost_id" bigint NOT NULL,
	"status" varchar(20) DEFAULT 'PENDING' NOT NULL,
	"total_price" numeric(10, 2) NOT NULL,
	"note" text,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT "bookings_id_korisnik_id_key" UNIQUE("korisnik_id","id"),
	CONSTRAINT "bookings_status_check" CHECK ((status)::text = ANY ((ARRAY['NA CEKANJU'::character varying, 'POTVRDJENO'::character varying, 'OTKAZANO'::character varying, 'ZAVRSENO'::character varying])::text[])),
	CONSTRAINT "bookings_total_price_check" CHECK (total_price >= (0)::numeric)
);
--> statement-breakpoint
CREATE TABLE "ocene" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ocene_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"booking_id" bigint NOT NULL,
	"korisnik_id" bigint NOT NULL,
	"rating" integer NOT NULL,
	"comment" text,
	"kreirano" timestamp DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT "ocene_booking_id_key" UNIQUE("booking_id"),
	CONSTRAINT "ocene_rating_check" CHECK ((rating >= 1) AND (rating <= 5))
);
--> statement-breakpoint
ALTER TABLE "profil_provajdera" ADD CONSTRAINT "profil_provajdera_korisnik_id_fkey" FOREIGN KEY ("korisnik_id") REFERENCES "public"."korisnici"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "servisi" ADD CONSTRAINT "servisi_provider_profile_id_fkey" FOREIGN KEY ("provider_profile_id") REFERENCES "public"."profil_provajdera"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "zaposleni" ADD CONSTRAINT "zaposleni_provider_profile_id_fkey" FOREIGN KEY ("provider_profile_id") REFERENCES "public"."profil_provajdera"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dostupnost" ADD CONSTRAINT "dostupnost_provider_profile_id_fkey" FOREIGN KEY ("provider_profile_id") REFERENCES "public"."profil_provajdera"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dostupnost" ADD CONSTRAINT "dostupnost_zaposleni_id_provider_profile_id_fkey" FOREIGN KEY ("provider_profile_id","zaposleni_id") REFERENCES "public"."zaposleni"("id","provider_profile_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_korisnik_id_fkey" FOREIGN KEY ("korisnik_id") REFERENCES "public"."korisnici"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_servis_id_provider_profile_id_fkey" FOREIGN KEY ("servis_id","provider_profile_id") REFERENCES "public"."servisi"("id","provider_profile_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_dostupnost_id_provider_profile_id_fkey" FOREIGN KEY ("provider_profile_id","dostupnost_id") REFERENCES "public"."dostupnost"("id","provider_profile_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ocene" ADD CONSTRAINT "ocene_booking_id_korisnik_id_fkey" FOREIGN KEY ("booking_id","korisnik_id") REFERENCES "public"."bookings"("id","korisnik_id") ON DELETE cascade ON UPDATE no action;
*/