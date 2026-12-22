
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { providerProfiles } from "@/db/schema/provajderProfil";
import { getCurrentUser, hasRole } from "@/lib/auth";

const updateProfileSchema = z.object({
    displayName: z.string().min(1).max(150).optional(),
    description: z.string().optional(),
    location: z.string().max(255).optional(),
}).strict().refine(
    data =>
        data.displayName !== undefined ||
        data.description !== undefined ||
        data.location !== undefined,
    { message: "Morate uneti bar jedan podatak za izmenu." }
);
// GET - pregled sopstvenog profila pružaoca
export async function GET(request: NextRequest) {
    const user = await getCurrentUser(request);

    if (!user) {
        return NextResponse.json(
            { message: "Morate biti prijavljeni." },
            { status: 401 }
        );
    }

    if (!hasRole(user, ["SAMOSTALAC", "USLUZNO PREDUZECE"])) {
        return NextResponse.json(
            { message: "Nemate profil pružaoca usluga." },
            { status: 403 }
        );
    }

    const [profile] = await db
        .select({
            id: providerProfiles.id,
            displayName: providerProfiles.displayName,
            description: providerProfiles.description,
            phone: providerProfiles.phone,
            location: providerProfiles.location,
            imageUrl: providerProfiles.imageUrl,
            providerType: providerProfiles.providerType,
            verified: providerProfiles.verified,
        })
        .from(providerProfiles)
        .where(eq(providerProfiles.userId, user.id))
        .limit(1);

    if (!profile) {
        return NextResponse.json(
            { message: "Profil pružaoca nije pronađen." },
            { status: 404 }
        );
    }

    return NextResponse.json({ profile });
}
export async function PATCH(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);

        // Proveravamo da li je korisnik prijavljen
        if (!user) {
            return NextResponse.json(
                { message: "Morate biti prijavljeni." },
                { status: 401 }
            );
        }

        // Samo pružaoci usluga mogu menjati ovaj profil
        if (!hasRole(user, ["SAMOSTALAC", "USLUZNO PREDUZECE"])) {
            return NextResponse.json(
                { message: "Nemate dozvolu za izmenu profila pružaoca." },
                { status: 403 }
            );
        }

        const body = await request.json();
        const validation = updateProfileSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message: "Neispravni podaci.",
                    errors: validation.error.flatten(),
                },
                { status: 400 }
            );
        }

        // Pronalazimo profil koji pripada prijavljenom korisniku
        const [profile] = await db
            .select()
            .from(providerProfiles)
            .where(eq(providerProfiles.userId, user.id))
            .limit(1);

        if (!profile) {
            return NextResponse.json(
                { message: "Profil pružaoca nije pronađen." },
                { status: 404 }
            );
        }

        const data = validation.data;

        // Menjamo samo dozvoljena polja
        const [updatedProfile] = await db
            .update(providerProfiles)
            .set({
                ...(data.displayName !== undefined && {
                    displayName: data.displayName,
                }),
                ...(data.description !== undefined && {
                    description: data.description,
                }),
                ...(data.location !== undefined && {
                    location: data.location,
                }),
            })
            .where(eq(providerProfiles.id, profile.id))
            .returning({
                id: providerProfiles.id,
                displayName: providerProfiles.displayName,
                description: providerProfiles.description,
                location: providerProfiles.location,
                providerType: providerProfiles.providerType,
            });

        return NextResponse.json({
            message: "Profil je uspešno izmenjen.",
            profile: updatedProfile,
        });

    } catch (error) {
        console.error("Greška prilikom izmene profila:", error);

        return NextResponse.json(
            { message: "Došlo je do greške prilikom izmene profila." },
            { status: 500 }
        );
    }
}
