
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

type Booking = {
  id: number;
  serviceName: string;
  providerName: string;
  date: string;
  time: string;
  price: number;
  status: 'NA CEKANJU' | 'POTVRDJENA' | 'ZAVRSENA' | 'OTKAZANA';
};

const bookings: Booking[] = [
  {
    id: 1,
    serviceName: 'Žensko šišanje',
    providerName: 'Studio Bella',
    date: '2026-12-20',
    time: '10:00',
    price: 1800,
    status: 'POTVRDJENA',
  },
  {
    id: 2,
    serviceName: 'Dubinsko čišćenje nameštaja',
    providerName: 'Marko Petrović',
    date: '2026-12-22',
    time: '14:30',
    price: 3500,
    status: 'NA CEKANJU',
  },
  {
    id: 3,
    serviceName: 'Manikir',
    providerName: 'Nail Art Studio',
    date: '2026-12-10',
    time: '12:00',
    price: 1500,
    status: 'ZAVRSENA',
  },
];

const statusLabels = {
  'NA CEKANJU': 'Na čekanju',
  POTVRDJENA: 'Potvrđena',
  ZAVRSENA: 'Završena',
  OTKAZANA: 'Otkazana',
};

const statusVariants = {
  'NA CEKANJU': 'warning',
  POTVRDJENA: 'success',
  ZAVRSENA: 'info',
  OTKAZANA: 'danger',
} as const;

export default function MyBookingsPage() {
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

                  <div className='mt-4 flex flex-wrap gap-4 text-sm text-gray-600'>
                    <span>Datum: {booking.date}</span>
                    <span>Vreme: {booking.time}</span>
                    <span>
                      Cena: {booking.price.toLocaleString('sr-RS')} RSD
                    </span>
                  </div>
                </div>

                <div className='flex flex-col items-start gap-3 sm:items-end'>
                  <Badge variant={statusVariants[booking.status]}>
                    {statusLabels[booking.status]}
                  </Badge>

                  {booking.status === 'NA CEKANJU' && (
                    <Button variant='danger' size='small' disabled>
                      Otkaži rezervaciju
                    </Button>
                  )}

                  {booking.status === 'ZAVRSENA' && (
                    <Button variant='outline' size='small' disabled>
                      Ostavi recenziju
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}
