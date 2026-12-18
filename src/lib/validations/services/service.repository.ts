import { db } from "@/db";
import { servisi, bookings } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import type {
  ServiceData,
  UpdateServiceData,
} from "@/lib/validations/service";

// Dodavanje usluge
export async function createService(
  providerProfileId: number,
  data: ServiceData
) {
  const [service] = await db
    .insert(servisi)
    .values({
      providerProfileId,
      name: data.name,
      opis: data.opis,
      cena: data.cena.toFixed(2),
      durationMinutes: data.durationMinutes,
      kategorija: data.kategorija,
      jeAktivan: true,
    })
    .returning();

  return service;
}

// Pregled sopstvenih usluga
export async function getMyServices(
  providerProfileId: number
) {
  return db
    .select()
    .from(servisi)
    .where(eq(servisi.providerProfileId, providerProfileId));
}

// Pronalaženje pojedinačne usluge
export async function getServiceById(
  id: number,
  providerProfileId: number
) {
  const [service] = await db
    .select()
    .from(servisi)
    .where(
      and(
        eq(servisi.id, id),
        eq(servisi.providerProfileId, providerProfileId)
      )
    );

  return service ?? null;
}

// Izmena usluge
export async function updateService(
  id: number,
  providerProfileId: number,
  data: UpdateServiceData
) {
  const [service] = await db
    .update(servisi)
    .set({
      ...data,
      cena: data.cena !== undefined
        ? data.cena.toFixed(2)
        : undefined,
    })
    .where(
      and(
        eq(servisi.id, id),
        eq(servisi.providerProfileId, providerProfileId)
      )
    )
    .returning();

  return service ?? null;
}

// Brisanje usluge
export async function deleteService(
  id: number,
  providerProfileId: number
) {
  const service = await getServiceById(id, providerProfileId);

  if (!service) {
    return { status: "not_found" } as const;
  }

  const existingBookings = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(
      and(
        eq(bookings.servisId, id),
        eq(bookings.providerProfileId, providerProfileId)
      )
    )
    .limit(1);

  if (existingBookings.length > 0) {
    return { status: "has_bookings" } as const;
  }

  try {
    const [deleted] = await db
      .delete(servisi)
      .where(
        and(
          eq(servisi.id, id),
          eq(servisi.providerProfileId, providerProfileId)
        )
      )
      .returning();

    if (!deleted) {
      return { status: "not_found" } as const;
    }

    return { status: "deleted" } as const;
  } catch (error) {
    const dbError = error as {
      code?: string;
      cause?: { code?: string };
    };

    if (
      dbError.code === "23503" ||
      dbError.cause?.code === "23503"
    ) {
      return { status: "has_bookings" } as const;
    }

    throw error;
  }
}