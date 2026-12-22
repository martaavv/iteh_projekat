import BookingForm from '@/components/bookings/BookingForm';
import ReviewList from '@/components/reviews/ReviewList';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq, and, sql, asc, desc, isNull, or, ne, notExists } from 'drizzle-orm';

import { db } from '@/db';
import {
  servisi,
  profilProvajdera,
  bookings,
  ocene,
  dostupnost,
  korisnici,
  zaposleni,
} from '@/db/schema';

import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

export const instant = false;

type ServiceDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ServiceDetailsPage({
  params,
}: ServiceDetailsPageProps) {
  const { id } = await params;
  const requestedServiceId = Number(id);

  if (!Number.isSafeInteger(requestedServiceId) || requestedServiceId <= 0) {
    notFound();
  }

  const [service] = await db
    .select({
      id: servisi.id,
      name: servisi.name,
      description: servisi.opis,
      price: servisi.cena,
      durationMinutes: servisi.durationMinutes,
      category: servisi.kategorija,
      providerProfileId: profilProvajdera.id,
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
    .where(eq(servisi.id, requestedServiceId))
    .groupBy(servisi.id, profilProvajdera.id);

  if (!service || !service.isActive) {
    notFound();
  }

  const [providerStats] = await db
    .select({
      completedServices: sql<number>`count(distinct ${bookings.id})::int`,
      averageRating: sql<number>`coalesce(avg(${ocene.rating}), 0)::float`,
    })
    .from(bookings)
    .leftJoin(ocene, eq(ocene.bookingId, bookings.id))
    .where(
      and(
        eq(bookings.providerProfileId, service.providerProfileId),
        eq(bookings.status, 'ZAVRSENO')
      )
    );

  const isVerified =
    service.providerType === 'USLUZNO PREDUZECE' &&
    Number(providerStats.completedServices) >= 10 &&
    Number(providerStats.averageRating) > 4.5;

  const isCompany = service.providerType === 'USLUZNO PREDUZECE';

  const providerServices = await db
    .select({
      id: servisi.id,
      name: servisi.name,
      price: servisi.cena,
      durationMinutes: servisi.durationMinutes,
    })
    .from(servisi)
    .where(
      and(
        eq(servisi.providerProfileId, service.providerProfileId),
        eq(servisi.jeAktivan, true)
      )
    )
    .orderBy(asc(servisi.name));

  const employees = isCompany
    ? await db
        .select({
          id: zaposleni.id,
          ime: zaposleni.ime,
          prezime: zaposleni.prezime,
        })
        .from(zaposleni)
        .where(
          and(
            eq(zaposleni.providerProfileId, service.providerProfileId),
            eq(zaposleni.active, true)
          )
        )
        .orderBy(asc(zaposleni.ime), asc(zaposleni.prezime))
    : [];

  const availableSlots = await db
    .select({
      id: dostupnost.id,
      employeeId: dostupnost.zaposleniId,
      startTime: dostupnost.pocetak,
      endTime: dostupnost.kraj,
      durationMinutes: sql<number>`(EXTRACT(EPOCH FROM (${dostupnost.kraj} - ${dostupnost.pocetak})) / 60)::float`,
    })
    .from(dostupnost)
    .leftJoin(
      zaposleni,
      and(
        eq(zaposleni.id, dostupnost.zaposleniId),
        eq(zaposleni.providerProfileId, dostupnost.providerProfileId)
      )
    )
    .where(
      and(
        eq(dostupnost.providerProfileId, service.providerProfileId),
        eq(dostupnost.jeDostupno, true),
        sql`${dostupnost.pocetak} > LOCALTIMESTAMP`,
        isCompany
          ? or(isNull(dostupnost.zaposleniId), eq(zaposleni.active, true))
          : isNull(dostupnost.zaposleniId),
        notExists(
          db
            .select({ id: bookings.id })
            .from(bookings)
            .where(
              and(
                eq(bookings.dostupnostId, dostupnost.id),
                ne(bookings.status, 'OTKAZANO')
              )
            )
        )
      )
    )
    .orderBy(asc(dostupnost.pocetak));

  const reviewsData = await db
    .select({
      id: ocene.id,
      userName: korisnici.email,
      rating: ocene.rating,
      comment: ocene.comment,
      createdAt: ocene.kreirano,
    })
    .from(ocene)
    .innerJoin(bookings, eq(ocene.bookingId, bookings.id))
    .innerJoin(korisnici, eq(ocene.korisnikId, korisnici.id))
    .where(
      and(
        eq(bookings.servisId, service.id),
        eq(bookings.status, 'ZAVRSENO')
      )
    )
    .orderBy(desc(ocene.kreirano));

  const reviews = reviewsData.map((review) => ({
    ...review,
    createdAt: String(review.createdAt),
  }));

  return (
    <main className='min-h-screen bg-[#F5F7FA] px-6 py-12'>
      <div className='mx-auto max-w-4xl'>
        <Link
          href='/services'
          className='mb-6 inline-block text-sm font-medium text-[#138C88] hover:underline'
        >
          ← Nazad na usluge
        </Link>

        <Card>
          <div className='mb-5 flex items-center justify-between gap-3'>
            <Badge variant='info'>{service.category}</Badge>

            <span className='text-sm text-gray-600'>
              ★ {Number(service.rating).toFixed(1)} ({service.reviewCount} recenzija)
            </span>
          </div>

          <h1 className='text-3xl font-bold text-[#172B4D]'>
            {service.name}
          </h1>

          <p className='mt-4 text-gray-600'>
            {service.description}
          </p>

          <div className='mt-8 grid gap-5 sm:grid-cols-2'>
            <div>
              <p className='text-sm text-gray-500'>Cena</p>
              <p className='mt-1 text-xl font-bold text-[#172B4D]'>
                {Number(service.price).toLocaleString('sr-RS')} RSD
              </p>
            </div>

            <div>
              <p className='text-sm text-gray-500'>Trajanje</p>
              <p className='mt-1 font-semibold text-[#172B4D]'>
                {service.durationMinutes} minuta
              </p>
            </div>

            <div>
              <p className='text-sm text-gray-500'>Pružalac usluge</p>

              <div className='mt-1 flex flex-wrap items-center gap-2'>
                <p className='font-semibold text-[#172B4D]'>
                  {service.providerName}
                </p>

                {isVerified && (
                  <Badge variant='info'>Verifikovan</Badge>
                )}
              </div>
            </div>

            <div>
              <p className='text-sm text-gray-500'>Lokacija</p>
              <p className='mt-1 font-semibold text-[#172B4D]'>
                {service.city}, {service.address}
              </p>
            </div>
          </div>

          <div className='mt-8 border-t border-gray-100 pt-6'>
            <h2 className='mb-4 text-xl font-semibold text-[#172B4D]'>
              Rezerviši uslugu
            </h2>

            <BookingForm
              serviceId={service.id}
              isCompany={isCompany}
              employees={employees}
              services={providerServices.map((item) => ({
                ...item,
                price: Number(item.price),
              }))}
              availableSlots={availableSlots}
            />
          </div>

          <div className='mt-8 border-t border-gray-100 pt-6'>
            <div className='mb-4'>
              <h2 className='text-xl font-semibold text-[#172B4D]'>
                Recenzije korisnika
              </h2>

              <p className='mt-1 text-sm text-gray-500'>
                Iskustva korisnika koji su završili ovu uslugu.
              </p>
            </div>

            <ReviewList reviews={reviews} />
          </div>
        </Card>
      </div>
    </main>
  );
}
