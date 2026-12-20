import { db } from "@/db";
import {
  zaposleni,
  dostupnost,
  bookings,
  profilProvajdera,
} from "@/db/schema";

import { eq, and, inArray } from "drizzle-orm";
import type {
  EmployeeData,
  UpdateEmployeeData,
} from "@/lib/validations/employee";


export async function createEmployee(
  providerProfileId: number,
  data: EmployeeData
) {
  const [employee] = await db
    .insert(zaposleni)
    .values({
      providerProfileId,
      ime: data.ime,
      prezime: data.prezime,
      email: data.email ?? null,
      telefon: data.telefon ?? null,
    })
    .returning();

  return employee;
}


export async function getMyEmployees(
  providerProfileId: number
) {
  return db
    .select()
    .from(zaposleni)
    .where(
      eq(zaposleni.providerProfileId, providerProfileId)
    );
}


export async function getEmployeeById(
  id: number,
  providerProfileId: number
) {
  const [employee] = await db
    .select()
    .from(zaposleni)
    .where(
      and(
        eq(zaposleni.id, id),
        eq(zaposleni.providerProfileId, providerProfileId)
      )
    );

  return employee ?? null;
}

// Izmena zaposlenog
// Izmena zaposlenog i njegovog statusa
export async function updateEmployee(
  id: number,
  providerProfileId: number,
  data: UpdateEmployeeData
) {
  return db.transaction(async (tx) => {
    await tx
      .select({ id: profilProvajdera.id })
      .from(profilProvajdera)
      .where(eq(profilProvajdera.id, providerProfileId))
      .for("update");

    const [existing] = await tx
      .select()
      .from(zaposleni)
      .where(
        and(
          eq(zaposleni.id, id),
          eq(zaposleni.providerProfileId, providerProfileId)
        )
      )
      .for("update");

    if (!existing) {
      return { status: "not_found" } as const;
    }

    if (data.active === false) {
      const [booking] = await tx
        .select({ id: bookings.id })
        .from(bookings)
        .innerJoin(
          dostupnost,
          eq(bookings.dostupnostId, dostupnost.id)
        )
        .where(
          and(
            eq(dostupnost.zaposleniId, id),
            eq(dostupnost.providerProfileId, providerProfileId),
            inArray(bookings.status, [
              "NA CEKANJU",
              "POTVRDJENO",
            ])
          )
        )
        .limit(1);

      if (booking) {
        return { status: "has_active_bookings" } as const;
      }
    }

    const [employee] = await tx
      .update(zaposleni)
      .set(data)
      .where(
        and(
          eq(zaposleni.id, id),
          eq(zaposleni.providerProfileId, providerProfileId)
        )
      )
      .returning();

    return {
      status: "updated",
      employee,
    } as const;
  });
}


export async function deleteEmployee(
  id: number,
  providerProfileId: number
) {
  const employee = await getEmployeeById(
    id,
    providerProfileId
  );

  if (!employee) {
    return { status: "not_found" } as const;
  }

  const existingAvailability = await db
    .select({ id: dostupnost.id })
    .from(dostupnost)
    .where(
      and(
        eq(dostupnost.zaposleniId, id),
        eq(dostupnost.providerProfileId, providerProfileId)
      )
    )
    .limit(1);

  if (existingAvailability.length > 0) {
    return { status: "has_availability" } as const;
  }

  try {
    const [deleted] = await db
      .delete(zaposleni)
      .where(
        and(
          eq(zaposleni.id, id),
          eq(zaposleni.providerProfileId, providerProfileId)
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
      return { status: "has_availability" } as const;
    }

    throw error;
  }
}