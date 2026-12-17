import { korisnici, profilProvajdera } from "../../drizzle/schema";
import { relations } from "drizzle-orm/relations";


export const usersRelations = relations(korisnici, ({ one }) => ({
    providerProfile: one(profilProvajdera),
}));

export const providerProfilesRelations = relations(profilProvajdera, ({ one }) => ({
    user: one(korisnici, {
        fields: [profilProvajdera.korisnikId],
        references: [korisnici.id],
    }),
}));