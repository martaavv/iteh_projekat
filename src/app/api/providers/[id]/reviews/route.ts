import { NextRequest, NextResponse } from 'next/server';
import { and, eq, desc, sql } from 'drizzle-orm';

import { db } from '@/db';
import {
  bookings,
  ocene,
  korisnici,
} from '@/db/schema';

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;
    const providerId = Number(id);

    if (!Number.isSafeInteger(providerId) || providerId <= 0) {
      return NextResponse.json(
        { message: 'ID pružaoca usluge nije ispravan.' },
        { status: 400 }
      );
    }

    const rows = await db
      .select({
        id: ocene.id,
        rating: ocene.rating,
        comment: ocene.comment,
        createdAt: ocene.kreirano,
        userName: korisnici.email,
        averageRating: sql<number>`(avg(${ocene.rating}) over ())::float`,
        reviewCount: sql<number>`(count(*) over ())::int`,
      })
      .from(ocene)
      .innerJoin(bookings, eq(ocene.bookingId, bookings.id))
      .innerJoin(korisnici, eq(ocene.korisnikId, korisnici.id))
      .where(
        and(
          eq(bookings.providerProfileId, providerId),
          eq(bookings.status, 'ZAVRSENO')
        )
      )
      .orderBy(desc(ocene.kreirano));

    const averageRating = rows[0]?.averageRating ?? 0;
    const reviewCount = rows[0]?.reviewCount ?? 0;
    const reviews = rows.map(({ id, rating, comment, createdAt, userName }) => ({
      id,
      rating,
      comment,
      createdAt,
      userName,
    }));

    return NextResponse.json(
      {
        reviews,
        averageRating: Number(averageRating.toFixed(2)),
        reviewCount,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Greška prilikom učitavanja ocena:', error);

    return NextResponse.json(
      { message: 'Došlo je do greške pri učitavanju ocena.' },
      { status: 500 }
    );
  }
}
