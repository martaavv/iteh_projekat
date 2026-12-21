
import { NextRequest, NextResponse } from "next/server";
import { eq, and, sql, ilike, or, gte, lte } from "drizzle-orm";

import { db } from "@/db";
import { servisi, profilProvajdera, ocene, bookings } from "@/db/schema";
import { requireProvider } from "@/lib/api/provider-auth";
import { handleCreateService } from "@/lib/api/services-api";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const search = searchParams.get("search");
    const category = searchParams.get("category");
    const location = searchParams.get("location");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const providerType = searchParams.get("providerType");
    const minRating = searchParams.get("minRating");

    const conditions = [eq(servisi.jeAktivan, true)];

    if (search) {
      conditions.push(
        or(
          ilike(servisi.name, `%${search}%`),
          ilike(servisi.opis, `%${search}%`),
          ilike(servisi.kategorija, `%${search}%`)
        )!
      );
    }

    if (category) {
      conditions.push(ilike(servisi.kategorija, `%${category}%`));
    }

    if (location) {
      conditions.push(
        or(
          ilike(profilProvajdera.grad, `%${location}%`),
          ilike(profilProvajdera.adresa, `%${location}%`)
        )!
      );
    }

    if (minPrice && Number.isFinite(Number(minPrice))) {
      conditions.push(gte(servisi.cena, minPrice));
    }

    if (maxPrice && Number.isFinite(Number(maxPrice))) {
      conditions.push(lte(servisi.cena, maxPrice));
    }

    if (providerType) {
      conditions.push(
        eq(
          profilProvajdera.provajderTip,
          providerType as typeof profilProvajdera.provajderTip.enumValues[number]
        )
      );
    }

    const ratingFilter =
      minRating && Number.isFinite(Number(minRating))
        ? Math.min(5, Math.max(0, Number(minRating)))
        : 0;

    const result = await db
      .select({
        id: servisi.id,
        name: servisi.name,
        description: servisi.opis,
        price: servisi.cena,
        durationMinutes: servisi.durationMinutes,
        category: servisi.kategorija,
        providerName: profilProvajdera.name,
        providerType: profilProvajdera.provajderTip,
        city: profilProvajdera.grad,
        address: profilProvajdera.adresa,
        rating: sql<number>`coalesce(avg(${ocene.rating}), 0)::float`,
        reviewCount: sql<number>`count(${ocene.id})::int`,
        isActive: servisi.jeAktivan,
      })
      .from(servisi)
      .innerJoin(
        profilProvajdera,
        eq(servisi.providerProfileId, profilProvajdera.id)
      )
      .leftJoin(
        bookings,
        and(
          eq(bookings.servisId, servisi.id),
          eq(bookings.status, "ZAVRSENO")
        )
      )
      .leftJoin(ocene, eq(ocene.bookingId, bookings.id))
      .where(and(...conditions))
      .groupBy(servisi.id, profilProvajdera.id)
      .having(
        sql`coalesce(avg(${ocene.rating}), 0) >= ${ratingFilter}`
      );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Greška pri učitavanju usluga:", error);

    return NextResponse.json(
      { message: "Došlo je do greške pri učitavanju usluga." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireProvider(request);

  if (!auth.success) {
    return auth.response;
  }

  return handleCreateService(request, auth.providerProfileId);
}
