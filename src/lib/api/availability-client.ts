import { apiRequest } from "@/lib/api/api-client";

import type {
  AvailabilityData,
  UpdateAvailabilityData,
} from "@/lib/validations/availability";

// Tip podataka koje vraća backend
type AvailabilityResponse = {
  id: number;
  providerProfileId: number;
  zaposleniId: number | null;
  pocetak: string;
  kraj: string;
  jeDostupno: boolean | null;
};

// Tip podataka koji koristi frontend
export type Availability = {
  id: number;
  providerProfileId: number;
  zaposleniId: number | null;
  pocetak: string;
  kraj: string;
  jeDostupno: boolean;
};

// Podaci koje frontend sme da šalje
export type CreateAvailabilityInput = Omit<
  AvailabilityData,
  "jeDostupno"
>;

export type UpdateAvailabilityInput = Omit<
  UpdateAvailabilityData,
  "jeDostupno"
>;

// Prilagođavanje datuma za frontend
function normalizeDateTime(value: string): string {
  return value.replace(" ", "T").slice(0, 16);
}

// Prilagođavanje podataka za frontend
function normalizeAvailability(
  availability: AvailabilityResponse
): Availability {
  return {
    id: availability.id,
    providerProfileId: availability.providerProfileId,
    zaposleniId: availability.zaposleniId,
    pocetak: normalizeDateTime(availability.pocetak),
    kraj: normalizeDateTime(availability.kraj),
    jeDostupno: availability.jeDostupno === true,
  };
}

// Pregled sopstvenih termina
export async function getMyAvailability(): Promise<Availability[]> {
  const availability = await apiRequest<
    AvailabilityResponse[]
  >("/api/availability/mine");

  return availability.map(normalizeAvailability);
}

// Dodavanje novog termina
export async function createAvailability(
  data: CreateAvailabilityInput
): Promise<Availability> {
  const availability = await apiRequest<
    AvailabilityResponse
  >("/api/availability", {
    method: "POST",
    body: JSON.stringify({
      zaposleniId: data.zaposleniId,
      pocetak: data.pocetak,
      kraj: data.kraj,
    }),
  });

  return normalizeAvailability(availability);
}

// Izmena postojećeg termina
export async function updateAvailability(
  id: number,
  data: UpdateAvailabilityInput
): Promise<Availability> {
  const availability = await apiRequest<
    AvailabilityResponse
  >(`/api/availability/${id}`, {
    method: "PATCH",
    body: JSON.stringify({
      zaposleniId: data.zaposleniId,
      pocetak: data.pocetak,
      kraj: data.kraj,
    }),
  });

  return normalizeAvailability(availability);
}

// Brisanje termina
export async function deleteAvailability(
  id: number
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/api/availability/${id}`,
    {
      method: "DELETE",
    }
  );
}