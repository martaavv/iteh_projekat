import BookingForm from '@/components/bookings/BookingForm';
import Rating from '@/components/reviews/Rating';
import ReviewForm from '@/components/reviews/ReviewForm';
import ReviewList, { type Review } from '@/components/reviews/ReviewList';

import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, and, sql } from 'drizzle-orm';
import { db } from '@/db';
import { servisi, profilProvajdera, bookings, ocene } from '@/db/schema';
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

type ServiceDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ServiceDetailsPage({
  params,
}: ServiceDetailsPageProps) {
  const { id } = await params;

  const [service] = await db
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
    .where(eq(servisi.id, Number(id)))
    .groupBy(servisi.id, profilProvajdera.id);

  if (!service || !service.isActive) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#F5F7FA] px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/services"
          className="mb-6 inline-block text-sm font-medium text-[#138C88] hover:underline"
        >
          ← Nazad na usluge
        </Link>

        <Card>
          <div className="mb-5 flex items-center justify-between gap-3">
            <Badge variant="info">{service.category}</Badge>
            <span className="text-sm text-gray-600">
              ★ {service.rating} ({service.reviewCount} recenzija)
            </span>
          </div>

          <h1 className="text-3xl font-bold text-[#172B4D]">
            {service.name}
          </h1>

          <p className="mt-4 text-gray-600">{service.description}</p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Cena</p>
              <p className="mt-1 text-xl font-bold text-[#172B4D]">
                {Number(service.price).toLocaleString("sr-RS")} RSD
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Trajanje</p>
              <p className="mt-1 font-semibold text-[#172B4D]">
                {service.durationMinutes} minuta
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Pružalac usluge</p>
              <p className="mt-1 font-semibold text-[#172B4D]">
                {service.providerName}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Lokacija</p>
              <p className="mt-1 font-semibold text-[#172B4D]">
                {service.city}, {service.address}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-gray-100 pt-6">
            <h2 className="mb-4 text-xl font-semibold text-[#172B4D]">
              Rezerviši uslugu
            </h2>
            <BookingForm
              serviceId={service.id}
              price={Number(service.price)}
            />
          </div>
        </Card>
      </div>
    </main>
  );
}
