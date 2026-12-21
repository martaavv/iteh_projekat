
import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';

import { db } from '@/db';
import { getCurrentUser, hasRole } from '@/lib/auth';

import {
  bookings,
  servisi,
  dostupnost,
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
        { message: 'Nemate dozvolu za kreiranje rezervacije.' },
        { status: 403 }
      );
    }

    const body = await request.json();

    const serviceId = Number(body.serviceId);
    const availabilityId = Number(body.availabilityId);

    if (
      !Number.isInteger(serviceId) ||
      serviceId <= 0 ||
      !Number.isInteger(availabilityId) ||
      availabilityId <= 0 ||
      (body.note !== undefined &&
        body.note !== null &&
        typeof body.note !== 'string')
    ) {
      return NextResponse.json(
        { message: 'Podaci za rezervaciju nisu ispravni.' },
        { status: 400 }
      );
    }

    const note = body.note?.trim() || null;

    const result = await db.transaction(async (tx) => {
      const [termin] = await tx
        .select()
        .from(dostupnost)
        .where(eq(dostupnost.id, availabilityId))
        .for('update');

      if (
        !termin ||
        !termin.jeDostupno ||
        new Date(termin.pocetak) <= new Date()
      ) {
        return { error: 'Termin nije dostupan.', status: 409 };
      }

      const [service] = await tx
        .select()
        .from(servisi)
        .where(
          and(
            eq(servisi.id, serviceId),
            eq(servisi.providerProfileId, termin.providerProfileId)
          )
        )
        .limit(1);

      if (!service || !service.jeAktivan) {
        return {
          error: 'Usluga nije pronađena ili nije aktivna.',
          status: 404,
        };
      }

      const duration =
        new Date(termin.kraj).getTime() -
        new Date(termin.pocetak).getTime();

      const expectedDuration = service.durationMinutes * 60 * 1000;

      if (duration !== expectedDuration) {
        return {
          error: 'Trajanje termina ne odgovara trajanju usluge.',
          status: 400,
        };
      }

      const [newBooking] = await tx
        .insert(bookings)
        .values({
          korisnikId: user.id,
          servisId: service.id,
          providerProfileId: service.providerProfileId,
          dostupnostId: termin.id,
          status: 'NA CEKANJU',
          totalPrice: service.cena,
          note,
        })
        .returning();

      await tx
        .update(dostupnost)
        .set({ jeDostupno: false })
        .where(eq(dostupnost.id, termin.id));

      return { booking: newBooking };
    });

    if ('error' in result) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        message: 'Rezervacija je uspešno kreirana.',
        booking: result.booking,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Greška prilikom kreiranja rezervacije:', error);

    return NextResponse.json(
      { message: 'Došlo je do greške prilikom kreiranja rezervacije.' },
      { status: 500 }
    );
  }
}
