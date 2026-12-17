
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { hash } from "bcrypt";
import { z } from "zod";

import { db } from "@/db";
import { users } from "@/db/schema/korisnici";
import { providerProfiles } from "@/db/schema/provajderProfil";

// 1. Definisanje pravila za proveru podataka
const registerSchema = z.object({
    //id, email,pass_hash,role
    firstName: z.string().min(1, "Ime je obavezno"),
    lastName: z.string().min(1, "Prezime je obavezno"),
    email: z.string().email("Email nije ispravan"),
    password: z.string().min(8, "Lozinka mora imati najmanje 8 karaktera"),
    role: z.enum(["KORISNIK", "SAMOSTALAC", "USLUZNO PREDUZECE"]),
    displayName: z.string().optional(),
    description: z.string().optional(),
    phone: z.string().optional(),
    location: z.string().optional(),
});

// 2. POST metoda za registraciju
export async function POST(request: Request) {
    try {
        // Preuzimanje podataka iz zahteva
        const body = await request.json();

        // Provera ispravnosti podataka
        const validation = registerSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { message: "Neispravni podaci", errors: validation.error.flatten() },
                { status: 400 }
            );
        }

        const {
            firstName,
            lastName,
            email,
            password,
            role,
            displayName,
            description,
            phone,
            location,
        } = validation.data;

        // 3. Provera da li email već postoji
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await db
            .select()
            .from(users)
            .where(eq(users.email, normalizedEmail))
            .limit(1);

        if (existingUser.length > 0) {
            return NextResponse.json(
                { message: "Korisnik sa ovom email adresom već postoji." },
                { status: 409 }
            );
        }

        // 4. Heširanje lozinke
        const passwordHash = await hash(password, 10);

        // 5. Kreiranje korisnika i, po potrebi, profila
        const result = await db.transaction(async (tx) => {

            const [newUser] = await tx
                .insert(users)
                .values({
                  
                    email: normalizedEmail,
                    passwordHash,
                    role,
                })
                .returning({
                    id: users.id,
                   
                    email: users.email,
                    role: users.role,
                });

            let newProfile = null;

            // Običan korisnik nema profil provajdera
            if (role !== "KORISNIK") {
                const [profile] = await tx
                    .insert(providerProfiles)
                      .values({
                            userId: newUser.id,
                            providerType: role,
                            displayName: displayName || `${firstName} ${lastName}`,
                            description,
                            location,
                        })
                    .returning();

                newProfile = profile;
            }

            return { user: newUser, providerProfile: newProfile };
        });

        // 6. Odgovor klijentu
        return NextResponse.json(
            {
                message: "Registracija je uspešna!",
                data: result,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Greška prilikom registracije:", error);

        return NextResponse.json(
            { message: "Došlo je do greške prilikom registracije." },
            { status: 500 }
        );
    }
}
