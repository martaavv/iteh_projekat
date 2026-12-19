import {
  availabilitySchema,
  type AvailabilityData,
} from "@/lib/validations/availability";

import { loadEmployees } from
  "@/lib/validations/employees/employee-storage";

export type Availability = AvailabilityData & {
  id: number;
  zaposleniId: number | null;
  jeDostupno: boolean;
};

const STORAGE_KEY = "servisplus-demo-availability";

export function loadAvailability(): Availability[] {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return [];
  }

  try {
    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAvailability(
  availability: Availability[]
) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(availability)
  );
}

function validateAvailability(
  data: AvailabilityData,
  availability: Availability[],
  excludeId?: number
) {
  const result = availabilitySchema.safeParse(data);

  if (!result.success) {
    throw new Error(
      "Proverite datum i vreme početka i završetka termina."
    );
  }

  const zaposleniId = data.zaposleniId ?? null;

  if (
    zaposleniId !== null &&
    !loadEmployees().some(
      (employee) => employee.id === zaposleniId
    )
  ) {
    throw new Error("Izabrani zaposleni ne postoji.");
  }

  const overlap = availability.some(
    (item) =>
      item.id !== excludeId &&
      item.zaposleniId === zaposleniId &&
      item.pocetak < data.kraj &&
      item.kraj > data.pocetak
  );

  if (overlap) {
    throw new Error(
      "Termin se preklapa sa postojećim terminom."
    );
  }

  return result.data;
}

export function addAvailability(
  data: AvailabilityData
) {
  const availability = loadAvailability();

  const validated = validateAvailability(
    data,
    availability
  );

  const item: Availability = {
    ...validated,
    id: Math.max(
      0,
      ...availability.map((a) => a.id)
    ) + 1,
    zaposleniId: validated.zaposleniId ?? null,
    jeDostupno: validated.jeDostupno ?? true,
  };

  saveAvailability([...availability, item]);

  return item;
}

export function editAvailability(
  id: number,
  data: AvailabilityData
) {
  const availability = loadAvailability();

  if (!availability.some((item) => item.id === id)) {
    throw new Error("Termin nije pronađen.");
  }

  const validated = validateAvailability(
    data,
    availability,
    id
  );

  saveAvailability(
    availability.map((item) =>
      item.id === id
        ? {
            ...item,
            ...validated,
            zaposleniId: validated.zaposleniId ?? null,
            jeDostupno:
              validated.jeDostupno ?? item.jeDostupno,
          }
        : item
    )
  );
}

export function removeAvailability(id: number) {
  const availability = loadAvailability();

  saveAvailability(
    availability.filter((item) => item.id !== id)
  );
}