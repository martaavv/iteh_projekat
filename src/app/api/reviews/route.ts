
import { NextRequest, NextResponse } from 'next/server';
import { and, eq, desc } from 'drizzle-orm';

import { db } from '@/db';
import { getCurrentUser, hasRole } from '@/lib/auth';

import {
  bookings,
  ocene,
   korisnici,
  profilProvajdera,
} from '@/db/schema';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);

    if (!user) {
      return NextResponse.json(
        { message: 'Morate biti prijavljeni.' },
        { status: 401 }
      );
    }

    if (!hasRole(user, ['KORISNIK'])) {
      return NextResponse.json(
        { message: 'Nemate dozvolu za ostavljanje ocene.' },
        { status: 403 }
      );
    }

    const body = await request.json();

    const bookingId = Number(body.bookingId);
    const rating = Number(body.rating);

    if (
      !Number.isInteger(bookingId) ||
      bookingId <= 0 ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      (body.comment !== undefined &&
        body.comment !== null &&
        typeof body.comment !== 'string')
    ) {
      return NextResponse.json(
        { message: 'Podaci za ocenu nisu ispravni.' },
        { status: 400 }
      );
    }

    const comment = body.comment?.trim() || null;

    const [booking] = await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.id, bookingId),
          eq(bookings.korisnikId, user.id)
        )
      )
      .limit(1);

    if (!booking) {
      return NextResponse.json(
        { message: 'Rezervacija nije pronađena.' },
        { status: 404 }
      );
    }

    if (booking.status !== 'ZAVRSENO') {
      return NextResponse.json(
        { message: 'Možete oceniti samo završenu rezervaciju.' },
        { status: 400 }
      );
    }

    const [existingReview] = await db
      .select()
      .from(ocene)
      .where(eq(ocene.bookingId, bookingId))
      .limit(1);

    if (existingReview) {
      return NextResponse.json(
        { message: 'Ova rezervacija je već ocenjena.' },
        { status: 409 }
      );
    }

    const [newReview] = await db
      .insert(ocene)
      .values({
        bookingId,
        korisnikId: user.id,
        rating,
        comment,
      })
      .returning();

    return NextResponse.json(
      {
        message: 'Ocena je uspešno sačuvana.',
        review: newReview,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Greška prilikom kreiranja ocene:', error);

    return NextResponse.json(
      { message: 'Došlo je do greške prilikom čuvanja ocene.' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);

    if (!user) {
      return NextResponse.json(
        { message: 'Morate biti prijavljeni.' },
        { status: 401 }
      );
    }

    if (!hasRole(user, ['SAMOSTALAC', 'USLUZNO PREDUZECE'])) {
      return NextResponse.json(
        { message: 'Nemate dozvolu za pregled recenzija.' },
        { status: 403 }
      );
    }

    const [providerProfile] = await db
      .select({
        id: profilProvajdera.id,
      })
      .from(profilProvajdera)
      .where(eq(profilProvajdera.korisnikId, user.id))
      .limit(1);

    if (!providerProfile) {
      return NextResponse.json(
        { message: 'Profil pružaoca usluga nije pronađen.' },
        { status: 404 }
      );
    }

    const reviews = await db
      .select({
        id: ocene.id,
        rating: ocene.rating,
        comment: ocene.comment,
        createdAt: ocene.kreirano,
        korisnikId: ocene.korisnikId,
        korisnikEmail: korisnici.email,
        bookingId: bookings.id,
      })
      .from(ocene)
      .innerJoin(
        bookings,
        eq(ocene.bookingId, bookings.id)
      )
      .innerJoin(
        korisnici,
        eq(ocene.korisnikId, korisnici.id)
      )
      .where(
        eq(
          bookings.providerProfileId,
          providerProfile.id
        )
      )
      .orderBy(desc(ocene.kreirano));

    const averageRating =
      reviews.length > 0
        ? Number(
            (
              reviews.reduce(
                (sum, review) => sum + review.rating,
                0
              ) / reviews.length
            ).toFixed(2)
          )
        : 0;

    return NextResponse.json({
      reviews,
      reviewCount: reviews.length,
      averageRating,
    });

  } catch (error) {
    console.error('Greška prilikom učitavanja recenzija:', error);

    return NextResponse.json(
      { message: 'Došlo je do greške prilikom učitavanja recenzija.' },
      { status: 500 }
    );
  }
}
