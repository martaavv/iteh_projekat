import { NextRequest, NextResponse } from 'next/server';
import { eq, desc } from 'drizzle-orm';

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
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;
    const providerId = Number(id);

    if (!Number.isInteger(providerId) || providerId <= 0) {
      return NextResponse.json(
        { message: 'ID pružaoca usluge nije ispravan.' },
        { status: 400 }
      );
    }

    const reviews = await db
      .select({
        id: ocene.id,
        rating: ocene.rating,
        comment: ocene.comment,
        createdAt: ocene.kreirano,
        customerName: korisnici.email,
      })
      .from(ocene)
      .innerJoin(bookings, eq(ocene.bookingId, bookings.id))
      .innerJoin(korisnici, eq(ocene.korisnikId, korisnici.id))
      .where(eq(bookings.providerProfileId, providerId))
      .orderBy(desc(ocene.kreirano));

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviews.length
        : 0;

    return NextResponse.json({
      reviews,
      averageRating: Number(averageRating.toFixed(2)),
      reviewCount: reviews.length,
    });
  } catch (error) {
    console.error('Greška prilikom učitavanja ocena:', error);

    return NextResponse.json(
      { message: 'Došlo je do greške pri učitavanju ocena.' },
      { status: 500 }
    );
  }
}