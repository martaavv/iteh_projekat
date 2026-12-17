
'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';

type BookingFormProps = {
  serviceId: number;
  price: number;
};

export default function BookingForm({ serviceId, price }: BookingFormProps) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    console.log({
      serviceId,
      date,
      time,
      note,
      price,
    });

    alert('Forma za rezervaciju je uspešno popunjena!');
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-5'>
      <div>
        <label className='mb-2 block text-sm font-medium text-gray-700'>
          Datum rezervacije
        </label>
        <input
          type='date'
          value={date}
          min={new Date().toISOString().split('T')[0]}
          onChange={(event) => setDate(event.target.value)}
          required
          className='w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-[#16A6A1]'
        />
      </div>

      <div>
        <label className='mb-2 block text-sm font-medium text-gray-700'>
          Vreme rezervacije
        </label>
        <input
          type='time'
          value={time}
          onChange={(event) => setTime(event.target.value)}
          required
          className='w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-[#16A6A1]'
        />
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

      <Button type='submit' fullWidth>
        Pošalji zahtev za rezervaciju
      </Button>
    </form>
  );
}
