
import { NextRequest, NextResponse } from 'next/server';
import { and, desc, eq } from 'drizzle-orm';

import { db } from '@/db';
import { getCurrentUser, hasRole } from '@/lib/auth';

import {
  bookings,
  servisi,
  profilProvajdera,
  dostupnost,
} from '@/db/schema';

export async function GET(request: NextRequest) {
  try {
    // 1. Provera prijavljenog korisnika
    const user = await getCurrentUser(request);

    if (!user) {
      return NextResponse.json(
        { message: 'Morate biti prijavljeni.' },
        { status: 401 }
      );
    }

    if (!hasRole(user, ['KORISNIK'])) {
      return NextResponse.json(
        { message: 'Nemate dozvolu za pregled rezervacija.' },
        { status: 403 }
      );
    }

    // 2. Dohvatanje rezervacija korisnika
    const userBookings = await db
      .select({
        id: bookings.id,
        status: bookings.status,
        totalPrice: bookings.totalPrice,
        note: bookings.note,
        createdAt: bookings.createdAt,

        serviceId: servisi.id,
        serviceName: servisi.name,
        serviceDescription: servisi.opis,
        serviceDuration: servisi.durationMinutes,
        category: servisi.kategorija,

        providerId: profilProvajdera.id,
        providerName: profilProvajdera.name,
        providerCity: profilProvajdera.grad,
        providerAddress: profilProvajdera.adresa,
        providerType: profilProvajdera.provajderTip,

        startTime: dostupnost.pocetak,
        endTime: dostupnost.kraj,
      })
      .from(bookings)
      .innerJoin(
        servisi,
        and(
          eq(servisi.id, bookings.servisId),
          eq(servisi.providerProfileId, bookings.providerProfileId)
        )
      )
      .innerJoin(
        profilProvajdera,
        eq(profilProvajdera.id, bookings.providerProfileId)
      )
      .innerJoin(
        dostupnost,
        and(
          eq(dostupnost.id, bookings.dostupnostId),
          eq(dostupnost.providerProfileId, bookings.providerProfileId)
        )
      )
      .where(eq(bookings.korisnikId, user.id))
      .orderBy(desc(bookings.createdAt));

    // 3. Vraćanje rezultata
    return NextResponse.json(
      {
        bookings: userBookings,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Greška prilikom dohvatanja rezervacija:', error);

    return NextResponse.json(
      { message: 'Došlo je do greške prilikom dohvatanja rezervacija.' },
      { status: 500 }
    );
  }
}
