'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';

type AvailableSlot = {
  id: number;
  employeeId: number | null;
  startTime: string;
  endTime: string;
  durationMinutes: number;
};

type ServiceOption = {
  id: number;
  name: string;
  price: number;
  durationMinutes: number;
};

type EmployeeOption = {
  id: number;
  ime: string;
  prezime: string;
};

type BookingFormProps = {
  serviceId: number;
  isCompany: boolean;
  services: ServiceOption[];
  employees: EmployeeOption[];
  availableSlots: AvailableSlot[];
};

const fieldClass =
  'w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-[#172B4D] outline-none focus:border-[#16A6A1] disabled:bg-gray-100 disabled:text-gray-500';

function formatDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split('-');
  return `${day}.${month}.${year}.`;
}

function formatTime(value: string) {
  return value.slice(11, 16);
}

function formatSlot(slot: AvailableSlot) {
  const differentDay =
    slot.startTime.slice(0, 10) !== slot.endTime.slice(0, 10);

  return differentDay
    ? `${formatTime(slot.startTime)} – ${formatDate(slot.endTime)} ${formatTime(slot.endTime)}`
    : `${formatTime(slot.startTime)} – ${formatTime(slot.endTime)}`;
}

export default function BookingForm({
  serviceId,
  isCompany,
  services,
  employees,
  availableSlots,
}: BookingFormProps) {
  const router = useRouter();
  const submitting = useRef(false);

  const [employee, setEmployee] = useState(isCompany ? '' : 'none');
  const [selectedServiceId, setSelectedServiceId] = useState(String(serviceId));
  const [date, setDate] = useState('');
  const [availabilityId, setAvailabilityId] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [bookedIds, setBookedIds] = useState<number[]>([]);

  const selectedService = services.find(
    (service) => String(service.id) === selectedServiceId
  );

  const employeeId = employee === 'none' ? null : Number(employee);
  const employeeSelected =
    employee === 'none' ||
    employees.some((item) => String(item.id) === employee);

  const matchingSlots = selectedService && employeeSelected
    ? availableSlots.filter(
        (slot) =>
          slot.employeeId === employeeId &&
          slot.durationMinutes >= selectedService.durationMinutes &&
          !bookedIds.includes(slot.id)
      )
    : [];

  const availableDates = Array.from(
    new Set(matchingSlots.map((slot) => slot.startTime.slice(0, 10)))
  ).sort();

  const slotsForDate = matchingSlots.filter(
    (slot) => slot.startTime.slice(0, 10) === date
  );

  const selectedSlot = slotsForDate.find(
    (slot) => String(slot.id) === availabilityId
  );

  const hasUnassignedSlots = availableSlots.some(
    (slot) => slot.employeeId === null
  );

  function resetDateAndSlot() {
    setDate('');
    setAvailabilityId('');
    setMessage('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current) return;

    if (!employeeSelected || !selectedService || !selectedSlot) {
      setIsError(true);
      setMessage('Izaberite pružaoca, uslugu, datum i slobodan termin.');
      return;
    }

    submitting.current = true;
    setIsLoading(true);
    setMessage('');
    setIsError(false);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId: selectedService.id,
          employeeId,
          availabilityId: selectedSlot.id,
          note,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setIsError(true);
        setMessage(
          data.message || 'Došlo je do greške prilikom rezervacije.'
        );

        if (response.status === 409) {
          setDate('');
          setAvailabilityId('');
          router.refresh();
        }

        return;
      }

      setBookedIds((previous) => [...previous, selectedSlot.id]);
      setDate('');
      setAvailabilityId('');
      setNote('');
      setMessage('Zahtev za rezervaciju je uspešno poslat!');
      router.refresh();
    } catch (error) {
      console.error('Greška prilikom slanja rezervacije:', error);
      setIsError(true);
      setMessage('Došlo je do greške. Pokušajte ponovo.');
    } finally {
      submitting.current = false;
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-5'>
      {isCompany && (
        <div>
          <label
            htmlFor='booking-employee'
            className='mb-2 block text-sm font-medium text-gray-700'
          >
            Izaberite zaposlenog
          </label>

          <select
            id='booking-employee'
            value={employee}
            onChange={(event) => {
              setEmployee(event.target.value);
              resetDateAndSlot();
            }}
            required
            disabled={isLoading}
            className={fieldClass}
          >
            <option value=''>Izaberite osobu</option>

            {employees.map((item) => (
              <option key={item.id} value={item.id}>
                {item.ime} {item.prezime}
              </option>
            ))}

            {hasUnassignedSlots && (
              <option value='none'>Bez određenog zaposlenog</option>
            )}
          </select>

          {employees.length === 0 && !hasUnassignedSlots && (
            <p className='mt-2 text-sm text-gray-500'>
              Trenutno nema dostupnih zaposlenih za rezervaciju.
            </p>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor='booking-service'
          className='mb-2 block text-sm font-medium text-gray-700'
        >
          Izaberite uslugu
        </label>

        <select
          id='booking-service'
          value={selectedServiceId}
          onChange={(event) => {
            setSelectedServiceId(event.target.value);
            resetDateAndSlot();
          }}
          required
          disabled={!employeeSelected || isLoading}
          className={fieldClass}
        >
          <option value=''>Izaberite uslugu</option>

          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name} – {service.durationMinutes} min –{' '}
              {service.price.toLocaleString('sr-RS')} RSD
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor='booking-date'
          className='mb-2 block text-sm font-medium text-gray-700'
        >
          Izaberite datum
        </label>

        <select
          id='booking-date'
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            setAvailabilityId('');
            setMessage('');
          }}
          required
          disabled={
            !employeeSelected ||
            !selectedService ||
            availableDates.length === 0 ||
            isLoading
          }
          className={fieldClass}
        >
          <option value=''>Izaberite datum</option>
          {availableDates.map((item) => (
            <option key={item} value={item}>
              {formatDate(item)}
            </option>
          ))}
        </select>

        {employeeSelected && selectedService && availableDates.length === 0 && (
          <p className='mt-2 rounded-lg bg-gray-100 p-3 text-sm text-gray-600'>
            Trenutno nema slobodnih termina koji odgovaraju izabranoj usluzi.
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor='booking-availability'
          className='mb-2 block text-sm font-medium text-gray-700'
        >
          Izaberite slobodan termin
        </label>

        <select
          id='booking-availability'
          value={availabilityId}
          onChange={(event) => {
            setAvailabilityId(event.target.value);
            setMessage('');
          }}
          required
          disabled={!date || slotsForDate.length === 0 || isLoading}
          className={fieldClass}
        >
          <option value=''>Izaberite termin</option>

          {slotsForDate.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {formatSlot(slot)}
            </option>
          ))}
        </select>
      </div>

      {selectedSlot && selectedService &&
        selectedSlot.durationMinutes > selectedService.durationMinutes && (
          <p className='text-sm text-gray-600'>
            Usluga traje {selectedService.durationMinutes} minuta.
            Rezerviše se ceo izabrani termin.
          </p>
        )}

      <div>
        <label
          htmlFor='booking-note'
          className='mb-2 block text-sm font-medium text-gray-700'
        >
          Napomena (opciono)
        </label>

        <textarea
          id='booking-note'
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          disabled={isLoading}
          placeholder='Unesite dodatne informacije...'
          className={fieldClass}
        />
      </div>

      {selectedService && (
        <div className='rounded-lg bg-[#F5F7FA] p-4'>
          <p className='text-sm text-gray-600'>
            Izabrana usluga: {selectedService.name}
          </p>
          <p className='mt-1 text-sm text-gray-600'>
            Trajanje: {selectedService.durationMinutes} minuta
          </p>
          <p className='mt-3 text-sm text-gray-600'>Ukupna cena</p>
          <p className='text-xl font-bold text-[#172B4D]'>
            {selectedService.price.toLocaleString('sr-RS')} RSD
          </p>
        </div>
      )}

      {message && (
        <p
          role={isError ? 'alert' : 'status'}
          className={`text-sm font-medium ${isError ? 'text-red-600' : 'text-[#138C88]'}`}
        >
          {message}
        </p>
      )}

      <Button
        type='submit'
        fullWidth
        disabled={
          isLoading ||
          !employeeSelected ||
          !selectedService ||
          !selectedSlot
        }
      >
        {isLoading ? 'Slanje...' : 'Pošalji zahtev za rezervaciju'}
      </Button>
    </form>
  );
}

