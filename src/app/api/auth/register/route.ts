
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { hash } from "bcrypt";
import { z } from "zod";

import { db } from "@/db";
import { users } from "@/db/schema/korisnici";
import { providerProfiles } from "@/db/schema/provajderProfil";

const registerSchema = z.object({
    firstName: z.string().trim().min(1, "Ime je obavezno"),
    lastName: z.string().trim().min(1, "Prezime je obavezno"),
    email: z.string().email("Email nije ispravan"),
    password: z.string().min(8, "Lozinka mora imati najmanje 8 karaktera"),
    role: z.enum(["KORISNIK", "SAMOSTALAC", "USLUZNO PREDUZECE"]),
    displayName: z.string().trim().optional(),
    description: z.string().optional(),
    phone: z.string().optional(),
    location: z.string().optional(),
});

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const validation = registerSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message: "Neispravni podaci",
                    errors: validation.error.flatten(),
                },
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

        const passwordHash = await hash(password, 10);

        const result = await db.transaction(async (tx) => {
            const [newUser] = await tx
                .insert(users)
                .values({
                    firstName,
                    lastName,
                    email: normalizedEmail,
                    passwordHash,
                    role,
                })
                .returning({
                    id: users.id,
                    firstName: users.firstName,
                    lastName: users.lastName,
                    email: users.email,
                    role: users.role,
                });

            let newProfile = null;

            if (role !== "KORISNIK") {
                const [profile] = await tx
                    .insert(providerProfiles)
                    .values({
                        userId: newUser.id,
                        providerType: role,
                        displayName:
                            displayName || `${firstName} ${lastName}`,
                        description,
                        phone,
                        location,
                    })
                    .returning();

                newProfile = profile;
            }

            return {
                user: newUser,
                providerProfile: newProfile,
            };
        });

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

