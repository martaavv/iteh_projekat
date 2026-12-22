import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';

import { db } from '@/db';
import { getCurrentUser, hasRole } from '@/lib/auth';

import {
  bookings,
  profilProvajdera,
} from '@/db/schema';

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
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
        { message: 'Nemate dozvolu za promenu statusa rezervacije.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const bookingId = Number(id);

    if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
      return NextResponse.json(
        { message: 'ID rezervacije nije ispravan.' },
        { status: 400 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: 'Potrebno je poslati željeni status rezervacije.' },
        { status: 400 }
      );
    }

    const requestedStatus =
      typeof body === 'object' && body !== null && 'status' in body
        ? body.status
        : undefined;

    if (
      requestedStatus !== 'POTVRDJENO' &&
      requestedStatus !== 'ZAVRSENO'
    ) {
      return NextResponse.json(
        { message: 'Dozvoljeni novi statusi su POTVRDJENO i ZAVRSENO.' },
        { status: 400 }
      );
    }

    const expectedStatus =
      requestedStatus === 'POTVRDJENO'
        ? 'NA CEKANJU'
        : 'POTVRDJENO';

    const result = await db.transaction(async (tx) => {
      const [provider] = await tx
        .select()
        .from(profilProvajdera)
        .where(
          and(
            eq(profilProvajdera.korisnikId, user.id),
            eq(profilProvajdera.provajderTip, user.role)
          )
        )
        .for('update');

      if (!provider) {
        return {
          error: 'Profil pružaoca usluge nije pronađen.',
          status: 404,
        } as const;
      }

      const [booking] = await tx
        .select()
        .from(bookings)
        .where(
          and(
            eq(bookings.id, bookingId),
            eq(bookings.providerProfileId, provider.id)
          )
        )
        .for('update');

      if (!booking) {
        return {
          error: 'Rezervacija nije pronađena.',
          status: 404,
        } as const;
      }

      if (booking.status !== expectedStatus) {
        return {
          error:
            requestedStatus === 'POTVRDJENO'
              ? 'Možete potvrditi samo rezervaciju koja je na čekanju.'
              : 'Možete završiti samo prethodno potvrđenu rezervaciju.',
          status: 409,
        } as const;
      }

      const [updatedBooking] = await tx
        .update(bookings)
        .set({ status: requestedStatus })
        .where(
          and(
            eq(bookings.id, bookingId),
            eq(bookings.providerProfileId, provider.id),
            eq(bookings.status, expectedStatus)
          )
        )
        .returning();

      if (!updatedBooking) {
        return {
          error: 'Status rezervacije je u međuvremenu promenjen.',
          status: 409,
        } as const;
      }

      return { booking: updatedBooking } as const;
    });

    if ('error' in result) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        message:
          requestedStatus === 'POTVRDJENO'
            ? 'Rezervacija je uspešno potvrđena.'
            : 'Rezervacija je uspešno označena kao završena.',
        booking: result.booking,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Greška prilikom promene statusa rezervacije:', error);

    return NextResponse.json(
      { message: 'Došlo je do greške prilikom promene statusa rezervacije.' },
      { status: 500 }
    );
  }
}
