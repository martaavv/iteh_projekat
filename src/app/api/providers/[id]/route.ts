
import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { NextRequest } from "next/server";
import { getCurrentUser, hasRole } from "@/lib/auth";
import { db } from "@/db";
import { providerProfiles } from "@/db/schema/provajderProfil";
import { servisi, bookings, ocene } from "@/drizzle/schema";

const MIN_COMPLETED_SERVICES = 20;
const MIN_AVERAGE_RATING = 4.5;

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const profileId = Number(id);

        if (!Number.isInteger(profileId) || profileId <= 0) {
            return NextResponse.json(
                { message: "Neispravan ID profila." },
                { status: 400 }
            );
        }

        // Pronalazimo profil pružaoca
        const [profile] = await db
            .select({
                id: providerProfiles.id,
                displayName: providerProfiles.displayName,
                description: providerProfiles.description,
                location: providerProfiles.location,
                providerType: providerProfiles.providerType,
            })
            .from(providerProfiles)
            .where(eq(providerProfiles.id, profileId))
            .limit(1);

        if (!profile) {
            return NextResponse.json(
                { message: "Profil nije pronađen." },
                { status: 404 }
            );
        }

        // Sve aktivne usluge pružaoca
        const services = await db
            .select()
            .from(servisi)
            .where(
                and(
                    eq(servisi.providerProfileId, profileId),
                    eq(servisi.jeAktivan, true)
                )
            );

        // Završene rezervacije i njihove ocene/komentari
        const completedServices = await db
            .select({
                bookingId: bookings.id,
                serviceName: servisi.name,
                rating: ocene.rating,
                comment: ocene.comment,
                reviewDate: ocene.kreirano,
            })
            .from(bookings)
            .innerJoin(
                servisi,
                eq(bookings.servisId, servisi.id)
            )
            .leftJoin(
                ocene,
                eq(ocene.bookingId, bookings.id)
            )
            .where(
                and(
                    eq(bookings.providerProfileId, profileId),
                    eq(bookings.status, "ZAVRSENO")
                )
            );

        // Računamo prosečnu ocenu
        const ratings = completedServices
            .filter(item => item.rating !== null)
            .map(item => Number(item.rating));

        const averageRating = ratings.length > 0
            ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
            : 0;

        const completedCount = completedServices.length;

        // Automatska verifikacija samo za uslužna preduzeća
        const verified =
            profile.providerType === "USLUZNO PREDUZECE" &&
            completedCount >= MIN_COMPLETED_SERVICES &&
            averageRating > MIN_AVERAGE_RATING;

        return NextResponse.json({
            profile: {
                ...profile,
                verified,
            },
            services,
            completedServices,
            statistics: {
                completedCount,
                averageRating: Number(averageRating.toFixed(2)),
                numberOfRatings: ratings.length,
            },
        });

    } catch (error) {
        console.error("Greška prilikom prikaza profila:", error);

        return NextResponse.json(
            { message: "Došlo je do greške prilikom učitavanja profila." },
            { status: 500 }
        );
    }
}

const updateProfileSchema = z.object({
    displayName: z.string().min(2).max(150).optional(),
    description: z.string().max(2000).optional(),
    location: z.string().max(255).optional(),
}).strict();

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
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
                { message: "Nemate dozvolu za izmenu profila." },
                { status: 403 }
            );
        }

        const { id } = await params;
        const profileId = Number(id);

        if (!Number.isInteger(profileId) || profileId <= 0) {
            return NextResponse.json(
                { message: "Neispravan ID profila." },
                { status: 400 }
            );
        }

        const [profile] = await db
            .select()
            .from(providerProfiles)
            .where(eq(providerProfiles.id, profileId))
            .limit(1);

        if (!profile) {
            return NextResponse.json(
                { message: "Profil nije pronađen." },
                { status: 404 }
            );
        }

        if (profile.userId !== user.id) {
            return NextResponse.json(
                { message: "Ne možete menjati tuđi profil." },
                { status: 403 }
            );
        }

        const body = await request.json();
        const parsed = updateProfileSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { message: "Neispravni podaci.", errors: parsed.error.flatten() },
                { status: 400 }
            );
        }

        if (Object.keys(parsed.data).length === 0) {
            return NextResponse.json(
                { message: "Niste uneli podatke za izmenu." },
                { status: 400 }
            );
        }

        const [updatedProfile] = await db
            .update(providerProfiles)
            .set(parsed.data)
            .where(eq(providerProfiles.id, profileId))
            .returning();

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
