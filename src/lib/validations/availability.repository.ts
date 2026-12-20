import { db } from "@/db";

import {
  dostupnost,
  zaposleni,
  profilProvajdera,
  bookings,
} from "@/db/schema";

import {
  eq,
  and,
  lt,
  gt,
  ne,
  isNull,
} from "drizzle-orm";

import type {
  AvailabilityData,
  UpdateAvailabilityData,
} from "@/lib/validations/availability";

type Transaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];

// Provera provajdera i zaposlenog
async function validateEmployee(
  tx: Transaction,
  providerProfileId: number,
  zaposleniId: number | null
) {
  const [provider] = await tx
    .select()
    .from(profilProvajdera)
    .where(
      eq(profilProvajdera.id, providerProfileId)
    )
    .for("update");

  if (!provider) {
    return "provider_not_found" as const;
  }

  if (zaposleniId === null) {
    return "valid" as const;
  }

  if (
    provider.provajderTip !== "USLUZNO PREDUZECE"
  ) {
    return "employee_not_allowed" as const;
  }

  const [employee] = await tx
    .select()
    .from(zaposleni)
    .where(
      and(
        eq(zaposleni.id, zaposleniId),
        eq(
          zaposleni.providerProfileId,
          providerProfileId
        )
      )
    );

  if (!employee) {
  return "employee_not_found" as const;
}

if (!employee.active) {
  return "employee_inactive" as const;
}

return "valid" as const;
}

// Provera preklapanja termina
async function hasOverlap(
  tx: Transaction,
  providerProfileId: number,
  zaposleniId: number | null,
  pocetak: string,
  kraj: string,
  excludeId?: number
) {
  const [existing] = await tx
    .select({ id: dostupnost.id })
    .from(dostupnost)
    .where(
      and(
        eq(
          dostupnost.providerProfileId,
          providerProfileId
        ),

        zaposleniId === null
          ? isNull(dostupnost.zaposleniId)
          : eq(dostupnost.zaposleniId, zaposleniId),

        lt(dostupnost.pocetak, kraj),

        gt(dostupnost.kraj, pocetak),

        excludeId !== undefined
          ? ne(dostupnost.id, excludeId)
          : undefined
      )
    )
    .limit(1);

  return existing !== undefined;
}

// 1. Kreiranje termina
export async function createAvailability(
  providerProfileId: number,
  data: AvailabilityData
) {
  return db.transaction(async (tx) => {
    const zaposleniId = data.zaposleniId ?? null;

    const validation = await validateEmployee(
      tx,
      providerProfileId,
      zaposleniId
    );

    if (validation !== "valid") {
      return { status: validation } as const;
    }

    if (
      new Date(data.kraj).getTime() <=
      new Date(data.pocetak).getTime()
    ) {
      return { status: "invalid_time" } as const;
    }

    const overlap = await hasOverlap(
      tx,
      providerProfileId,
      zaposleniId,
      data.pocetak,
      data.kraj
    );

    if (overlap) {
      return { status: "overlap" } as const;
    }

    const [created] = await tx
      .insert(dostupnost)
      .values({
        providerProfileId,
        zaposleniId,
        pocetak: data.pocetak,
        kraj: data.kraj,
        jeDostupno: data.jeDostupno ?? true,
      })
      .returning();

    return {
      status: "created",
      availability: created,
    } as const;
  });
}

// 2. Pregled sopstvenih termina
export async function getMyAvailability(
  providerProfileId: number
) {
  return db
    .select()
    .from(dostupnost)
    .where(
      eq(
        dostupnost.providerProfileId,
        providerProfileId
      )
    )
    .orderBy(dostupnost.pocetak);
}

// 3. Pronalaženje pojedinačnog termina
export async function getAvailabilityById(
  id: number,
  providerProfileId: number
) {
  const [availability] = await db
    .select()
    .from(dostupnost)
    .where(
      and(
        eq(dostupnost.id, id),
        eq(
          dostupnost.providerProfileId,
          providerProfileId
        )
      )
    );

  return availability ?? null;
}

// 4. Izmena termina
export async function updateAvailability(
  id: number,
  providerProfileId: number,
  data: UpdateAvailabilityData
) {
  return db.transaction(async (tx) => {
    await tx
      .select({ id: profilProvajdera.id })
      .from(profilProvajdera)
      .where(
        eq(profilProvajdera.id, providerProfileId)
      )
      .for("update");

    const [existing] = await tx
      .select()
      .from(dostupnost)
      .where(
        and(
          eq(dostupnost.id, id),
          eq(
            dostupnost.providerProfileId,
            providerProfileId
          )
        )
      )
      .for("update");

    if (!existing) {
      return { status: "not_found" } as const;
    }

    const [booking] = await tx
      .select({ id: bookings.id })
      .from(bookings)
      .where(eq(bookings.dostupnostId, id))
      .limit(1);

    if (booking) {
      return { status: "has_bookings" } as const;
    }

    const zaposleniId =
      data.zaposleniId !== undefined
        ? data.zaposleniId
        : existing.zaposleniId;

    const pocetak =
      data.pocetak ?? existing.pocetak;

    const kraj =
      data.kraj ?? existing.kraj;

    const validation = await validateEmployee(
      tx,
      providerProfileId,
      zaposleniId
    );

    if (validation !== "valid") {
      return { status: validation } as const;
    }

    if (
      new Date(kraj).getTime() <=
      new Date(pocetak).getTime()
    ) {
      return { status: "invalid_time" } as const;
    }

    const overlap = await hasOverlap(
      tx,
      providerProfileId,
      zaposleniId,
      pocetak,
      kraj,
      id
    );

    if (overlap) {
      return { status: "overlap" } as const;
    }

    const [updated] = await tx
      .update(dostupnost)
      .set({
        zaposleniId,
        pocetak,
        kraj,
        jeDostupno:
          data.jeDostupno ?? existing.jeDostupno,
      })
      .where(
        and(
          eq(dostupnost.id, id),
          eq(
            dostupnost.providerProfileId,
            providerProfileId
          )
        )
      )
      .returning();

    return {
      status: "updated",
      availability: updated,
    } as const;
  });
}

// 5. Brisanje termina
export async function deleteAvailability(
  id: number,
  providerProfileId: number
) {
  try {
    return await db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(dostupnost)
        .where(
          and(
            eq(dostupnost.id, id),
            eq(
              dostupnost.providerProfileId,
              providerProfileId
            )
          )
        )
        .for("update");

      if (!existing) {
        return { status: "not_found" } as const;
      }

      const [booking] = await tx
        .select({ id: bookings.id })
        .from(bookings)
        .where(eq(bookings.dostupnostId, id))
        .limit(1);

      if (booking) {
        return { status: "has_bookings" } as const;
      }

      await tx
        .delete(dostupnost)
        .where(
          and(
            eq(dostupnost.id, id),
            eq(
              dostupnost.providerProfileId,
              providerProfileId
            )
          )
        );

      return { status: "deleted" } as const;
    });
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