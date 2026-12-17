
import { NextRequest, NextResponse } from "next/server";
import { eq, ne } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { users } from "@/db/schema/korisnici";
import { getCurrentUser } from "@/lib/auth";

// GET - pregled sopstvenih podataka
export async function GET(request: NextRequest) {
    const user = await getCurrentUser(request);

    if (!user) {
        return NextResponse.json(
            { message: "Morate biti prijavljeni." },
            { status: 401 }
        );
    }

    return NextResponse.json({ user });
}

// PATCH - izmena sopstvenih podataka
export async function PATCH(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);

        if (!user) {
            return NextResponse.json(
                { message: "Morate biti prijavljeni." },
                { status: 401 }
            );
        }

        const schema = z.object({
            email: z.string().email("Email nije ispravan").optional(),
        }).strict().refine(
            data => data.email !== undefined,
            { message: "Nema podataka za izmenu." }
        );

        const body = await request.json();
        const validation = schema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message: "Neispravni podaci.",
                    errors: validation.error.flatten(),
                },
                { status: 400 }
            );
        }

        const newEmail = validation.data.email!.trim().toLowerCase();

        // Provera da li email već koristi neki drugi korisnik
        const [existingUser] = await db
            .select()
            .from(users)
            .where(eq(users.email, newEmail))
            .limit(1);

        if (existingUser && existingUser.id !== user.id) {
            return NextResponse.json(
                { message: "Ovaj email već koristi drugi korisnik." },
                { status: 409 }
            );
        }

        const [updatedUser] = await db
            .update(users)
            .set({ email: newEmail })
            .where(eq(users.id, user.id))
            .returning({
                id: users.id,
                email: users.email,
                role: users.role,
                createdAt: users.createdAt,
            });

        return NextResponse.json({
            message: "Podaci su uspešno izmenjeni.",
            user: updatedUser,
        });

    } catch (error) {
        console.error("Greška prilikom izmene korisnika:", error);

        return NextResponse.json(
            { message: "Došlo je do greške prilikom izmene." },
            { status: 500 }
        );
    }
}
