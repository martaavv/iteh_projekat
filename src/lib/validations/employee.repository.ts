import { db } from "@/db";
import { zaposleni, dostupnost } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import type {
  EmployeeData,
  UpdateEmployeeData,
} from "@/lib/validations/employee";

// Dodavanje zaposlenog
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

// Pregled zaposlenih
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

// Pronalaženje pojedinačnog zaposlenog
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
export async function updateEmployee(
  id: number,
  providerProfileId: number,
  data: UpdateEmployeeData
) {
  const [employee] = await db
    .update(zaposleni)
    .set(data)
    .where(
      and(
        eq(zaposleni.id, id),
        eq(zaposleni.providerProfileId, providerProfileId)
      )
    )
    .returning();

  return employee ?? null;
}

// Brisanje zaposlenog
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