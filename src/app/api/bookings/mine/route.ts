import { NextRequest, NextResponse } from 'next/server';
import { and, desc, eq } from 'drizzle-orm';

import { db } from '@/db';
import { getCurrentUser, hasRole } from '@/lib/auth';

import {
  bookings,
  servisi,
  profilProvajdera,
  dostupnost,
  korisnici,
  zaposleni,
  ocene,
} from '@/db/schema';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);

    if (!user) {
      return NextResponse.json(
        { message: 'Morate biti prijavljeni.' },
        { status: 401 }
      );
    }

    const isCustomer = hasRole(user, ['KORISNIK']);
    const isProvider = hasRole(user, ['SAMOSTALAC', 'USLUZNO PREDUZECE']);

    if (!isCustomer && !isProvider) {
      return NextResponse.json(
        { message: 'Nemate dozvolu za pregled rezervacija.' },
        { status: 403 }
      );
    }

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

        customerEmail: korisnici.email,
        employeeId: zaposleni.id,
        employeeFirstName: zaposleni.ime,
        employeeLastName: zaposleni.prezime,
        reviewId: ocene.id,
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
      .innerJoin(korisnici, eq(korisnici.id, bookings.korisnikId))
      .leftJoin(
        zaposleni,
        and(
          eq(zaposleni.id, dostupnost.zaposleniId),
          eq(zaposleni.providerProfileId, dostupnost.providerProfileId)
        )
      )
      .leftJoin(
        ocene,
        and(
          eq(ocene.bookingId, bookings.id),
          eq(ocene.korisnikId, bookings.korisnikId)
        )
      )
      .where(
        isCustomer
          ? eq(bookings.korisnikId, user.id)
          : and(
              eq(profilProvajdera.korisnikId, user.id),
              eq(profilProvajdera.provajderTip, user.role)
            )
      )
      .orderBy(desc(bookings.createdAt), desc(bookings.id));

    return NextResponse.json(
      {
        view: isCustomer ? 'customer' : 'provider',
        bookings: userBookings,
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch (error) {
    console.error('Greška prilikom dohvatanja rezervacija:', error);

    return NextResponse.json(
      { message: 'Došlo je do greške prilikom dohvatanja rezervacija.' },
      { status: 500 }
    );
  }
}
