import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { profilProvajdera } from "@/db/schema";
import { getCurrentUser, hasRole } from "@/lib/auth";

// GET - pregled sopstvenog profila pružaoca
export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);

        if (!user) {
            return NextResponse.json(
                { message: "Morate biti prijavljeni." },
                { status: 401 }
            );
        }

        if (!hasRole(user, ["SAMOSTALAC", "USLUZNO PREDUZECE"])) {
            return NextResponse.json(
                { message: "Nemate dozvolu za pregled profila pružaoca." },
                { status: 403 }
            );
        }

        const [provider] = await db
            .select()
            .from(profilProvajdera)
            .where(eq(profilProvajdera.korisnikId, user.id))
            .limit(1);

        if (!provider) {
            return NextResponse.json(
                { message: "Profil pružaoca usluga nije pronađen." },
                { status: 404 }
            );
        }

        const profile = {
            id: provider.id,
            displayName: provider.name,
            description: provider.opis,
            phone: null,
            location: provider.adresa,
            imageUrl: null,
            providerType: provider.provajderTip,
            verified: false,
        };

        return NextResponse.json(
            { profile },
            { headers: { "Cache-Control": "no-store" } }
        );

    } catch (error) {
        console.error("Greška prilikom učitavanja profila pružaoca:", error);

        return NextResponse.json(
            { message: "Došlo je do greške prilikom učitavanja profila pružaoca." },
            { status: 500 }
        );
    }
}

// PATCH - izmena sopstvenog profila pružaoca
export async function PATCH(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);

        if (!user) {
            return NextResponse.json(
                { message: "Morate biti prijavljeni." },
                { status: 401 }
            );
        }

        if (!hasRole(user, ["SAMOSTALAC", "USLUZNO PREDUZECE"])) {
            return NextResponse.json(
                { message: "Nemate dozvolu za izmenu profila pružaoca." },
                { status: 403 }
            );
        }

        const schema = z.object({
            displayName: z.string().trim().min(1).max(150),
            description: z.string().trim().nullable(),
            location: z.string().trim().max(255),
        }).strict();

        const body = await request.json();
        const validation = schema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message: "Podaci za izmenu profila nisu ispravni.",
                    errors: validation.error.flatten(),
                },
                { status: 400 }
            );
        }

        const data = validation.data;

        const [updatedProvider] = await db
            .update(profilProvajdera)
            .set({
                name: data.displayName,
                opis: data.description || null,
                adresa: data.location || null,
            })
            .where(eq(profilProvajdera.korisnikId, user.id))
            .returning();

        if (!updatedProvider) {
            return NextResponse.json(
                { message: "Profil pružaoca usluga nije pronađen." },
                { status: 404 }
            );
        }

        const profile = {
            id: updatedProvider.id,
            displayName: updatedProvider.name,
            description: updatedProvider.opis,
            phone: null,
            location: updatedProvider.adresa,
            imageUrl: null,
            providerType: updatedProvider.provajderTip,
            verified: false,
        };

        return NextResponse.json({
            message: "Profil je uspešno izmenjen.",
            profile,
        });

    } catch (error) {
        console.error("Greška prilikom izmene profila pružaoca:", error);

        return NextResponse.json(
            { message: "Došlo je do greške prilikom izmene profila." },
            { status: 500 }
        );
    }
}