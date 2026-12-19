
'use client';

import { useEffect, useState } from 'react';

import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ReviewForm from '@/components/reviews/ReviewForm';

type Booking = {
  id: number;
  status: 'NA CEKANJU' | 'POTVRDJENO' | 'ZAVRSENO' | 'OTKAZANO';
  totalPrice: string;
  note: string | null;
  serviceId: number;
  serviceName: string;
  serviceDescription: string;
  serviceDuration: number;
  category: string;
  providerId: number;
  providerName: string;
  providerCity: string;
  providerAddress: string;
  providerType: string;
  startTime: string;
  endTime: string;
};

const statusLabels: Record<Booking['status'], string> = {
  'NA CEKANJU': 'Na čekanju',
  POTVRDJENO: 'Potvrđena',
  ZAVRSENO: 'Završena',
  OTKAZANO: 'Otkazana',
};

const statusVariants = {
  'NA CEKANJU': 'warning',
  POTVRDJENO: 'success',
  ZAVRSENO: 'info',
  OTKAZANO: 'danger',
} as const;

function formatDate(date: string) {
  const [year, month, day] = date.slice(0, 10).split('-');
  return `${day}.${month}.${year}.`;
}

function formatTime(date: string) {
  return date.slice(11, 16);
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelingId, setCancelingId] = useState<number | null>(null);
  const [reviewBookingId, setReviewBookingId] = useState<number | null>(null);

  // Preuzimanje rezervacija iz baze
  async function loadBookings() {
    try {
      setError('');

      const response = await fetch('/api/bookings/mine');

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Neuspešno učitavanje rezervacija.');
      }

      setBookings(data.bookings);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Došlo je do greške prilikom učitavanja rezervacija.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  // Otkazivanje rezervacije
  async function handleCancel(bookingId: number) {
    const confirmed = window.confirm(
      'Da li ste sigurni da želite da otkažete ovu rezervaciju?'
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancelingId(bookingId);
      setError('');

      const response = await fetch(
        `/api/bookings/${bookingId}/cancel`,
        {
          method: 'PATCH',
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Otkazivanje nije uspelo.');
      }

      await loadBookings();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Došlo je do greške prilikom otkazivanja rezervacije.'
      );
    } finally {
      setCancelingId(null);
    }
  }

  return (
    <main className='min-h-screen bg-[#F5F7FA] px-6 py-12'>
      <div className='mx-auto max-w-5xl'>
        <div className='mb-8'>
          <h1 className='text-3xl font-bold text-[#172B4D]'>
            Moje rezervacije
          </h1>

          <p className='mt-2 text-gray-600'>
            Pregled svih vaših rezervacija i njihovih statusa.
          </p>
        </div>

        {error && (
          <div className='mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-700'>
            {error}
          </div>
        )}

        {loading ? (
          <p className='text-gray-600'>Učitavanje rezervacija...</p>
        ) : bookings.length === 0 ? (
          <Card>
            <p className='py-4 text-center text-gray-600'>
              Trenutno nemate nijednu rezervaciju.
            </p>
          </Card>
        ) : (
          <div className='space-y-5'>
            {bookings.map((booking) => (
              <Card key={booking.id}>
                <div className='flex flex-col justify-between gap-5 sm:flex-row sm:items-center'>
                  <div>
                    <h2 className='text-xl font-semibold text-[#172B4D]'>
                      {booking.serviceName}
                    </h2>

                    <p className='mt-1 text-sm text-gray-600'>
                      Pružalac usluge: {booking.providerName}
                    </p>

                    <p className='mt-1 text-sm text-gray-600'>
                      Lokacija: {booking.providerCity},{' '}
                      {booking.providerAddress}
                    </p>

                    <div className='mt-4 flex flex-wrap gap-4 text-sm text-gray-600'>
                      <span>
                        Datum: {formatDate(booking.startTime)}
                      </span>

                      <span>
                        Vreme: {formatTime(booking.startTime)} -{' '}
                        {formatTime(booking.endTime)}
                      </span>

                      <span>
                        Cena:{' '}
                        {Number(booking.totalPrice).toLocaleString('sr-RS')}{' '}
                        RSD
                      </span>
                    </div>
                  </div>

                  <div className='flex flex-col items-start gap-3 sm:items-end'>
                    <Badge variant={statusVariants[booking.status]}>
                      {statusLabels[booking.status]}
                    </Badge>

                    {(booking.status === 'NA CEKANJU' ||
                      booking.status === 'POTVRDJENO') && (
                      <Button
                        variant='danger'
                        size='small'
                        loading={cancelingId === booking.id}
                        onClick={() => handleCancel(booking.id)}
                      >
                        Otkaži rezervaciju
                      </Button>
                    )}

                    {booking.status === 'ZAVRSENO' && (
                      <Button
                        variant='outline'
                        size='small'
                        onClick={() =>
                          setReviewBookingId(
                            reviewBookingId === booking.id
                              ? null
                              : booking.id
                          )
                        }
                      >
                        {reviewBookingId === booking.id
                          ? 'Zatvori formu'
                          : 'Ostavi recenziju'}
                      </Button>
                    )}
                  </div>
                </div>

                {booking.status === 'ZAVRSENO' &&
                  reviewBookingId === booking.id && (
                    <div className='mt-6 border-t border-gray-100 pt-6'>
                      <h3 className='mb-4 text-lg font-semibold text-[#172B4D]'>
                        Oceni uslugu: {booking.serviceName}
                      </h3>

                      <ReviewForm
                        bookingId={booking.id}
                        onSuccess={loadBookings}
                      />
                    </div>
                  )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
