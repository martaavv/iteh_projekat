
'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';

type AvailableSlot = {
  id: number;
  startTime: string;
  endTime: string;
};

type BookingFormProps = {
  serviceId: number;
  price: number;
  availableSlots: AvailableSlot[];
};

export default function BookingForm({
  serviceId,
  price,
  availableSlots,
}: BookingFormProps) {
  const [availabilityId, setAvailabilityId] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const formatDateTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleString('sr-RS', {
      dateStyle: 'long',
      timeStyle: 'short',
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!availabilityId) {
      setMessage('Molimo vas da izaberete slobodan termin.');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId,
          availabilityId: Number(availabilityId),
          note,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || 'Došlo je do greške prilikom rezervacije.');
        return;
      }

      setMessage('Zahtev za rezervaciju je uspešno poslat!');
      setAvailabilityId('');
      setNote('');
    } catch (error) {
      console.error('Greška prilikom slanja rezervacije:', error);
      setMessage('Došlo je do greške. Pokušajte ponovo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-5'>
      <div>
        <label className='mb-2 block text-sm font-medium text-gray-700'>
          Izaberite slobodan termin
        </label>

        {availableSlots.length === 0 ? (
          <p className='rounded-lg bg-gray-100 p-4 text-sm text-gray-600'>
            Trenutno nema dostupnih termina za ovu uslugu.
          </p>
        ) : (
          <select
            value={availabilityId}
            onChange={(event) => setAvailabilityId(event.target.value)}
            required
            className='w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-[#16A6A1]'
          >
            <option value=''>Izaberite termin</option>

            {availableSlots.map((slot) => (
              <option key={slot.id} value={slot.id}>
                {formatDateTime(slot.startTime)} –{' '}
                {new Date(slot.endTime).toLocaleTimeString('sr-RS', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </option>
            ))}
          </select>
        )}
      </div>

      <div>
        <label className='mb-2 block text-sm font-medium text-gray-700'>
          Napomena (opciono)
        </label>

        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          placeholder='Unesite dodatne informacije...'
          className='w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-[#16A6A1]'
        />
      </div>

      <div className='rounded-lg bg-[#F5F7FA] p-4'>
        <p className='text-sm text-gray-600'>Ukupna cena</p>
        <p className='text-xl font-bold text-[#172B4D]'>
          {price.toLocaleString('sr-RS')} RSD
        </p>
      </div>

      {message && (
        <p className='text-sm font-medium text-[#138C88]'>
          {message}
        </p>
      )}

      <Button
        type='submit'
        fullWidth
        disabled={isLoading || availableSlots.length === 0}
      >
        {isLoading ? 'Slanje...' : 'Pošalji zahtev za rezervaciju'}
      </Button>
    </form>
  );
}
