"use client";

import { useState } from "react";

import type { Availability } from
  "@/lib/api/availability-client";

type AvailabilityCalendarProps = {
  availability: Availability[];
  selectedDate: string;
  today: string;
  onSelectDate: (date: string) => void;
};

const weekdays = [
  "Pon",
  "Uto",
  "Sre",
  "Čet",
  "Pet",
  "Sub",
  "Ned",
];

const months = [
  "Januar",
  "Februar",
  "Mart",
  "April",
  "Maj",
  "Jun",
  "Jul",
  "Avgust",
  "Septembar",
  "Oktobar",
  "Novembar",
  "Decembar",
];

function formatDate(
  year: number,
  month: number,
  day: number
) {
  return `${year}-${String(month + 1).padStart(
    2,
    "0"
  )}-${String(day).padStart(2, "0")}`;
}

export default function AvailabilityCalendar({
  availability,
  selectedDate,
  today,
  onSelectDate,
}: AvailabilityCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(`${selectedDate}T12:00:00`)
  );

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay =
    (new Date(year, month, 1).getDay() + 6) % 7;

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate();

  function changeMonth(direction: number) {
    setCurrentMonth(
      new Date(year, month + direction, 1)
    );
  }

  return (
    <section className="rounded-xl bg-white p-4 text-[#172B4D] shadow-md md:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="Prethodni mesec"
          onClick={() => changeMonth(-1)}
          className="rounded-lg border border-gray-200 px-4 py-2 font-semibold hover:bg-gray-100"
        >
          ←
        </button>

        <h2 className="text-xl font-bold">
          {months[month]} {year}.
        </h2>

        <button
          type="button"
          aria-label="Sledeći mesec"
          onClick={() => changeMonth(1)}
          className="rounded-lg border border-gray-200 px-4 py-2 font-semibold hover:bg-gray-100"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {weekdays.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-sm font-semibold text-gray-500"
          >
            {day}
          </div>
        ))}

        {Array.from({ length: firstDay }).map(
          (_, index) => (
            <div key={`empty-${index}`} />
          )
        )}

        {Array.from(
          { length: daysInMonth },
          (_, index) => index + 1
        ).map((day) => {
          const date = formatDate(
            year,
            month,
            day
          );

          const dayStart = `${date}T00:00`;
          const nextDate = new Date(
            year,
            month,
            day + 1
          );

          const dayEnd = `${formatDate(
            nextDate.getFullYear(),
            nextDate.getMonth(),
            nextDate.getDate()
          )}T00:00`;

          const daySlots = availability.filter(
            (item) =>
              item.pocetak < dayEnd &&
              item.kraj > dayStart
          );

          const isSelected =
            date === selectedDate;

          const isPast = date < today;

          const hasAvailable = !isPast && daySlots.some(
            (item) => item.jeDostupno
          );

          const hasUnavailable = daySlots.some(
            (item) => isPast || !item.jeDostupno
          );

          return (
            <button
              key={date}
              type="button"
              aria-pressed={isSelected}
              title={isPast ? "Pregled prethodnog datuma" : undefined}
              onClick={() => onSelectDate(date)}
              className={`flex min-h-14 flex-col items-center justify-center rounded-lg p-2 transition md:min-h-20 ${
                isPast
                  ? isSelected
                    ? "bg-gray-300 font-semibold text-gray-700"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  : isSelected
                    ? "bg-[#16A6A1] font-semibold text-white"
                    : "bg-[#F5F7FA] hover:bg-teal-50"
              }`}
            >
              <span>{day}</span>

              <div className="mt-1 flex gap-1">
                {hasAvailable && (
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isSelected
                        ? "bg-white"
                        : "bg-[#16A6A1]"
                    }`}
                  />
                )}

                {hasUnavailable && (
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-4 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#16A6A1]" />
          Slobodan termin
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500" />
          Nedostupan termin
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-gray-300" />
          Prethodni datum (samo pregled)
        </div>
      </div>
    </section>
  );
}
