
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
        { message: 'Nemate dozvolu za završavanje rezervacije.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const bookingId = Number(id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return NextResponse.json(
        { message: 'ID rezervacije nije ispravan.' },
        { status: 400 }
      );
    }

    const result = await db.transaction(async (tx) => {
      const [provider] = await tx
        .select()
        .from(profilProvajdera)
        .where(eq(profilProvajdera.korisnikId, user.id))
        .limit(1);

      if (!provider) {
        return {
          error: 'Profil pružaoca usluge nije pronađen.',
          status: 404,
        };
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
        };
      }

      if (booking.status === 'OTKAZANO') {
        return {
          error: 'Otkazana rezervacija ne može biti označena kao završena.',
          status: 400,
        };
      }

      if (booking.status === 'ZAVRSENO') {
        return {
          error: 'Rezervacija je već završena.',
          status: 400,
        };
      }

      const [updatedBooking] = await tx
        .update(bookings)
        .set({ status: 'ZAVRSENO' })
        .where(eq(bookings.id, bookingId))
        .returning();

      return { booking: updatedBooking };
    });

    if ('error' in result) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        message: 'Rezervacija je uspešno označena kao završena.',
        booking: result.booking,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Greška prilikom završavanja rezervacije:', error);

    return NextResponse.json(
      { message: 'Došlo je do greške prilikom završavanja rezervacije.' },
      { status: 500 }
    );
  }
}
