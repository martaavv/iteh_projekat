
import { relations } from 'drizzle-orm';

import {
  korisnici,
  profilProvajdera,
  servisi,
  zaposleni,
  dostupnost,
  bookings,
  ocene,
} from './schema';

// KORISNICI

export const korisniciRelations = relations(
  korisnici,
  ({ one, many }) => ({
    profilProvajdera: one(profilProvajdera),
    bookings: many(bookings),
    ocene: many(ocene),
  }),
);

// PROFILI PROVAJDERA

export const profilProvajderaRelations = relations(
  profilProvajdera,
  ({ one, many }) => ({
    korisnik: one(korisnici, {
      fields: [profilProvajdera.korisnikId],
      references: [korisnici.id],
    }),
    servisi: many(servisi),
    zaposleni: many(zaposleni),
    dostupnost: many(dostupnost),
    bookings: many(bookings),
  }),
);

// USLUGE

export const servisiRelations = relations(
  servisi,
  ({ one, many }) => ({
    provajder: one(profilProvajdera, {
      fields: [servisi.providerProfileId],
      references: [profilProvajdera.id],
    }),
    bookings: many(bookings),
  }),
);

// ZAPOSLENI

export const zaposleniRelations = relations(
  zaposleni,
  ({ one, many }) => ({
    provajder: one(profilProvajdera, {
      fields: [zaposleni.providerProfileId],
      references: [profilProvajdera.id],
    }),
    dostupnost: many(dostupnost),
  }),
);

// DOSTUPNOST

export const dostupnostRelations = relations(
  dostupnost,
  ({ one, many }) => ({
    provajder: one(profilProvajdera, {
      fields: [dostupnost.providerProfileId],
      references: [profilProvajdera.id],
    }),
    zaposleni: one(zaposleni, {
      fields: [dostupnost.providerProfileId, dostupnost.zaposleniId],
      references: [zaposleni.providerProfileId, zaposleni.id],
    }),
    bookings: many(bookings),
  }),
);

// REZERVACIJE

export const bookingsRelations = relations(
  bookings,
  ({ one, many }) => ({
    korisnik: one(korisnici, {
      fields: [bookings.korisnikId],
      references: [korisnici.id],
    }),
    servis: one(servisi, {
      fields: [bookings.providerProfileId, bookings.servisId],
      references: [servisi.providerProfileId, servisi.id],
    }),
    provajder: one(profilProvajdera, {
      fields: [bookings.providerProfileId],
      references: [profilProvajdera.id],
    }),
    dostupnost: one(dostupnost, {
      fields: [bookings.providerProfileId, bookings.dostupnostId],
      references: [dostupnost.providerProfileId, dostupnost.id],
    }),
    ocena: one(ocene),
  }),
);

// OCENE

export const oceneRelations = relations(
  ocene,
  ({ one }) => ({
    booking: one(bookings, {
      fields: [ocene.korisnikId, ocene.bookingId],
      references: [bookings.korisnikId, bookings.id],
    }),
    korisnik: one(korisnici, {
      fields: [ocene.korisnikId],
      references: [korisnici.id],
    }),
  }),
);
