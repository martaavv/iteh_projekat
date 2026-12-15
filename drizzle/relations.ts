import { relations } from "drizzle-orm/relations";
import { korisnici, profilProvajdera, servisi, zaposleni, dostupnost, bookings, ocene } from "./schema";

export const profilProvajderaRelations = relations(profilProvajdera, ({one, many}) => ({
	korisnici: one(korisnici, {
		fields: [profilProvajdera.korisnikId],
		references: [korisnici.id]
	}),
	servisis: many(servisi),
	zaposlenis: many(zaposleni),
	dostupnosts: many(dostupnost),
}));

export const korisniciRelations = relations(korisnici, ({many}) => ({
	profilProvajderas: many(profilProvajdera),
	bookings: many(bookings),
}));

export const servisiRelations = relations(servisi, ({one, many}) => ({
	profilProvajdera: one(profilProvajdera, {
		fields: [servisi.providerProfileId],
		references: [profilProvajdera.id]
	}),
	bookings: many(bookings),
}));

export const zaposleniRelations = relations(zaposleni, ({one, many}) => ({
	profilProvajdera: one(profilProvajdera, {
		fields: [zaposleni.providerProfileId],
		references: [profilProvajdera.id]
	}),
	dostupnosts: many(dostupnost),
}));

export const dostupnostRelations = relations(dostupnost, ({one, many}) => ({
	profilProvajdera: one(profilProvajdera, {
		fields: [dostupnost.providerProfileId],
		references: [profilProvajdera.id]
	}),
	zaposleni: one(zaposleni, {
		fields: [dostupnost.providerProfileId],
		references: [zaposleni.id]
	}),
	bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({one, many}) => ({
	korisnici: one(korisnici, {
		fields: [bookings.korisnikId],
		references: [korisnici.id]
	}),
	servisi: one(servisi, {
		fields: [bookings.servisId],
		references: [servisi.id]
	}),
	dostupnost: one(dostupnost, {
		fields: [bookings.providerProfileId],
		references: [dostupnost.id]
	}),
	ocenes: many(ocene),
}));

export const oceneRelations = relations(ocene, ({one}) => ({
	booking: one(bookings, {
		fields: [ocene.bookingId],
		references: [bookings.id]
	}),
}));