'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ReviewForm from '@/components/reviews/ReviewForm';

type BookingStatus =
  | 'NA CEKANJU'
  | 'POTVRDJENO'
  | 'ZAVRSENO'
  | 'OTKAZANO';

type BookingView = 'customer' | 'provider';
type ProviderStatus = 'POTVRDJENO' | 'ZAVRSENO';

type Booking = {
  id: number;
  status: BookingStatus;
  totalPrice: string;
  note: string | null;
  serviceId: number;
  serviceName: string;
  serviceDescription: string | null;
  serviceDuration: number;
  category: string | null;
  providerId: number;
  providerName: string;
  providerCity: string | null;
  providerAddress: string | null;
  providerType: string;
  startTime: string;
  endTime: string;
  customerEmail: string;
  employeeId: number | null;
  employeeFirstName: string | null;
  employeeLastName: string | null;
  reviewId: number | null;
};

type BookingsResponse = {
  view: BookingView;
  bookings: Booking[];
};

const statusLabels: Record<BookingStatus, string> = {
  'NA CEKANJU': 'Na čekanju',
  POTVRDJENO: 'Potvrđeno',
  ZAVRSENO: 'Završeno',
  OTKAZANO: 'Otkazano',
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

async function readJson<T>(response: Response, fallback: string): Promise<T> {
  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new Error(`${fallback} Server nije vratio ispravan odgovor (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    const message =
      typeof data === 'object' &&
      data !== null &&
      'message' in data &&
      typeof data.message === 'string'
        ? data.message
        : fallback;

    throw new Error(message);
  }

  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error(fallback);
  }

  return data as T;
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [view, setView] = useState<BookingView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [reviewBookingId, setReviewBookingId] = useState<number | null>(null);

  const actionInProgress = useRef(false);
  const loadVersion = useRef(0);

  const loadBookings = useCallback(async () => {
    const version = ++loadVersion.current;

    try {
      const response = await fetch('/api/bookings/mine', {
        cache: 'no-store',
      });

      const data = await readJson<BookingsResponse>(
        response,
        'Neuspešno učitavanje rezervacija.'
      );

      if (
        (data.view !== 'customer' && data.view !== 'provider') ||
        !Array.isArray(data.bookings)
      ) {
        throw new Error('Server je vratio neispravne podatke o rezervacijama.');
      }

      if (version !== loadVersion.current) return;

      setView(data.view);
      setBookings(data.bookings);
      setError('');

      setReviewBookingId((previous) => {
        const selected = data.bookings.find((booking) => booking.id === previous);

        return selected &&
          selected.status === 'ZAVRSENO' &&
          selected.reviewId === null
          ? previous
          : null;
      });
    } catch (error) {
      if (version !== loadVersion.current) return;

      setError(
        error instanceof Error
          ? error.message
          : 'Došlo je do greške prilikom učitavanja rezervacija.'
      );
    } finally {
      if (version === loadVersion.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadBookings();

    function refreshOnFocus() {
      if (!actionInProgress.current) {
        void loadBookings();
      }
    }

    window.addEventListener('focus', refreshOnFocus);

    return () => {
      loadVersion.current += 1;
      window.removeEventListener('focus', refreshOnFocus);
    };
  }, [loadBookings]);

  async function handleAction(
    bookingId: number,
    action: ProviderStatus | 'OTKAZANO'
  ) {
    if (actionInProgress.current) return;

    const cancel = action === 'OTKAZANO';

    if (
      cancel &&
      !window.confirm('Da li ste sigurni da želite da otkažete ovu rezervaciju?')
    ) {
      return;
    }

    if (
      action === 'ZAVRSENO' &&
      !window.confirm('Da li je usluga izvršena i želite da označite rezervaciju kao završenu?')
    ) {
      return;
    }

    actionInProgress.current = true;
    setBusyId(bookingId);
    setError('');
    setMessage('');

    try {
      const response = await fetch(
        cancel
          ? `/api/bookings/${bookingId}/cancel`
          : `/api/bookings/${bookingId}`,
        cancel
          ? { method: 'PATCH' }
          : {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: action }),
            }
      );

      let data: { message?: string };

      try {
        data = await readJson<{ message?: string }>(
          response,
          'Promena statusa rezervacije nije uspela.'
        );
      } catch (error) {
        if (response.status === 409 || response.status === 404) {
          await loadBookings();
        }
        throw error;
      }

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: action }
            : booking
        )
      );

      setMessage(data.message || 'Status rezervacije je uspešno promenjen.');
      await loadBookings();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Došlo je do greške prilikom promene statusa rezervacije.'
      );
    } finally {
      actionInProgress.current = false;
      setBusyId(null);
    }
  }

  async function handleReviewSuccess() {
    setReviewBookingId(null);
    setMessage('Ocena je uspešno sačuvana.');
    await loadBookings();
  }

  const isProvider = view === 'provider';
  const isCustomer = view === 'customer';

  return (
    <main className='min-h-screen bg-[#F5F7FA] px-6 py-12'>
      <div className='mx-auto max-w-5xl'>
        <div className='mb-8 flex flex-wrap items-start justify-between gap-3'>
          <div>
            <h1 className='text-3xl font-bold text-[#172B4D]'>
              {isProvider ? 'Rezervacije korisnika' : 'Moje rezervacije'}
            </h1>

            <p className='mt-2 text-gray-600'>
              {isProvider
                ? 'Potvrdite zahteve i označite izvršene usluge kao završene.'
                : 'Pregled svih vaših rezervacija i njihovih statusa.'}
            </p>
          </div>

          <Button
            variant='outline'
            size='small'
            disabled={loading || busyId !== null}
            onClick={() => void loadBookings()}
          >
            Osveži
          </Button>
        </div>

        {message && (
          <div role='status' className='mb-6 rounded-lg bg-green-50 p-4 text-sm text-green-700'>
            {message}
          </div>
        )}

        {error && (
          <div role='alert' className='mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-700'>
            {error}
          </div>
        )}

        {loading ? (
          <p className='text-gray-600'>Učitavanje rezervacija...</p>
        ) : !view ? (
          <Card>
            <p className='py-4 text-center text-gray-600'>
              Rezervacije nije moguće učitati.
            </p>
          </Card>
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

                    {isProvider ? (
                      <p className='mt-1 text-sm text-gray-600'>
                        Korisnik: {booking.customerEmail}
                      </p>
                    ) : (
                      <p className='mt-1 text-sm text-gray-600'>
                        Pružalac usluge: {booking.providerName}
                      </p>
                    )}

                    {(booking.providerCity || booking.providerAddress) && (
                      <p className='mt-1 text-sm text-gray-600'>
                        Lokacija: {[booking.providerCity, booking.providerAddress]
                          .filter(Boolean)
                          .join(', ')}
                      </p>
                    )}

                    {booking.employeeId !== null && (
                      <p className='mt-1 text-sm text-gray-600'>
                        Zaposleni: {booking.employeeFirstName} {booking.employeeLastName}
                      </p>
                    )}

                    <div className='mt-4 flex flex-wrap gap-4 text-sm text-gray-600'>
                      <span>
                        Datum: {formatDate(booking.startTime)}
                      </span>

                      <span>
                        Vreme: {formatTime(booking.startTime)} -{' '}
                        {booking.startTime.slice(0, 10) !== booking.endTime.slice(0, 10)
                          ? `${formatDate(booking.endTime)} ${formatTime(booking.endTime)}`
                          : formatTime(booking.endTime)}
                      </span>

                      <span>
                        Cena:{' '}
                        {Number(booking.totalPrice).toLocaleString('sr-RS')}{' '}
                        RSD
                      </span>
                    </div>

                    {booking.note && (
                      <p className='mt-3 text-sm text-gray-600'>
                        Napomena: {booking.note}
                      </p>
                    )}
                  </div>

                  <div className='flex flex-col items-start gap-3 sm:items-end'>
                    <Badge variant={statusVariants[booking.status]}>
                      {statusLabels[booking.status]}
                    </Badge>

                    {isProvider && booking.status === 'NA CEKANJU' && (
                      <Button
                        size='small'
                        loading={busyId === booking.id}
                        disabled={busyId !== null}
                        onClick={() => void handleAction(booking.id, 'POTVRDJENO')}
                      >
                        Potvrdi rezervaciju
                      </Button>
                    )}

                    {isProvider && booking.status === 'POTVRDJENO' && (
                      <Button
                        size='small'
                        loading={busyId === booking.id}
                        disabled={busyId !== null}
                        onClick={() => void handleAction(booking.id, 'ZAVRSENO')}
                      >
                        Završi rezervaciju
                      </Button>
                    )}

                    {isCustomer &&
                      (booking.status === 'NA CEKANJU' ||
                        booking.status === 'POTVRDJENO') && (
                        <Button
                          variant='danger'
                          size='small'
                          loading={busyId === booking.id}
                          disabled={busyId !== null}
                          onClick={() => void handleAction(booking.id, 'OTKAZANO')}
                        >
                          Otkaži rezervaciju
                        </Button>
                      )}

                    {isCustomer &&
                      booking.status === 'ZAVRSENO' &&
                      booking.reviewId === null && (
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

                    {isCustomer &&
                      booking.status === 'ZAVRSENO' &&
                      booking.reviewId !== null && (
                        <span className='text-sm font-medium text-[#138C88]'>
                          Usluga je ocenjena
                        </span>
                      )}
                  </div>
                </div>

                {isCustomer &&
                  booking.status === 'ZAVRSENO' &&
                  booking.reviewId === null &&
                  reviewBookingId === booking.id && (
                    <div className='mt-6 border-t border-gray-100 pt-6'>
                      <h3 className='mb-4 text-lg font-semibold text-[#172B4D]'>
                        Oceni uslugu: {booking.serviceName}
                      </h3>

                      <ReviewForm
                        bookingId={booking.id}
                        onSuccess={handleReviewSuccess}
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
