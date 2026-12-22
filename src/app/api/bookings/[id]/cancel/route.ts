
import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';

import { db } from '@/db';
import { getCurrentUser, hasRole } from '@/lib/auth';

import {
  bookings,
  dostupnost,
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
        { message: 'Nemate dozvolu za otkazivanje rezervacije.' },
        { status: 403 }
      );
    }

    // 2. Preuzimanje ID-ja rezervacije iz URL-a
    const { id } = await params;
    const bookingId = Number(id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return NextResponse.json(
        { message: 'ID rezervacije nije ispravan.' },
        { status: 400 }
      );
    }

    // 3. Pronalaženje rezervacije i provera vlasništva
    const result = await db.transaction(async (tx) => {
      const [booking] = await tx
        .select()
        .from(bookings)
        .where(
          and(
            eq(bookings.id, bookingId),
            eq(bookings.korisnikId, user.id)
          )
        )
        .limit(1)
        .for('update');
        

      if (!booking) {
        return {
          error: 'Rezervacija nije pronađena.',
          status: 404,
        };
      }

      if (
        booking.status === 'OTKAZANO' ||
        booking.status === 'ZAVRSENO'
      ) {
        return {
          error: 'Ovu rezervaciju nije moguće otkazati.',
          status: 400,
        };
      }

      // 4. Promena statusa rezervacije
      await tx
        .update(bookings)
        .set({ status: 'OTKAZANO' })
        .where(eq(bookings.id, bookingId));

      // 5. Ponovno oslobađanje termina
      await tx
        .update(dostupnost)
        .set({ jeDostupno: true })
        .where(
          and(
            eq(dostupnost.id, booking.dostupnostId),
            eq(dostupnost.providerProfileId, booking.providerProfileId)
          )
        );

      return { success: true };
    });

    if ('error' in result) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(
      { message: 'Rezervacija je uspešno otkazana.' },
      { status: 200 }
    );

  } catch (error) {
    console.error('Greška prilikom otkazivanja rezervacije:', error);

    return NextResponse.json(
      { message: 'Došlo je do greške prilikom otkazivanja rezervacije.' },
      { status: 500 }
    );
  }
}


