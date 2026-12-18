import { NextResponse } from 'next/server';
import { eq, and, sql } from 'drizzle-orm';

import { db } from '@/db';
import { servisi, profilProvajdera, ocene, bookings } from '@/db/schema';

export async function GET() {
  try {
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
          eq(bookings.status, 'ZAVRSENO')
        )
      )
      .leftJoin(ocene, eq(ocene.bookingId, bookings.id))
      .where(eq(servisi.jeAktivan, true))
      .groupBy(
        servisi.id,
        profilProvajdera.id
      );

    return NextResponse.json(result);
  } catch (error) {
    console.error('Greška pri učitavanju usluga:', error);

    return NextResponse.json(
      { message: 'Došlo je do greške pri učitavanju usluga.' },
      { status: 500 }
    );
  }
}
