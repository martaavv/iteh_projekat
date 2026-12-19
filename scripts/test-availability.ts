import { db } from "../src/db";

import {
  korisnici,
  profilProvajdera,
  dostupnost,
  zaposleni,
  servisi,
  bookings,
} from "../src/db/schema";

import { eq } from "drizzle-orm";
import assert from "node:assert/strict";

import {
  createAvailability,
  getMyAvailability,
  getAvailabilityById,
  updateAvailability,
  deleteAvailability,
} from "../src/lib/validations/availability.repository";

import {
  availabilitySchema,
  updateAvailabilitySchema,
} from "../src/lib/validations/availability";

async function findProvider(email: string) {
  const [provider] = await db
    .select({
      id: profilProvajdera.id,
      korisnikId: korisnici.id,
    })
    .from(profilProvajdera)
    .innerJoin(
      korisnici,
      eq(profilProvajdera.korisnikId, korisnici.id)
    )
    .where(eq(korisnici.email, email));

  if (!provider) {
    throw new Error(`Provajder nije pronadjen: ${email}`);
  }

  return provider;
}

async function testAvailability() {
  const freelancer = await findProvider(
    "test.provajder@example.com"
  );

  const company = await findProvider(
    "test.preduzece@example.com"
  );

  let availabilityId: number | undefined;
  let employeeId: number | undefined;
  let employeeAvailabilityId: number | undefined;
  let serviceId: number | undefined;
  let bookingId: number | undefined;
  let customerId: number | undefined;

  try {
    // 1. Validacija vremena

    const invalid = availabilitySchema.safeParse({
      pocetak: "2099-01-15T11:00",
      kraj: "2099-01-15T10:00",
    });

    assert.equal(invalid.success, false);

    console.log("1. Validacija vremena: USPESNO");

    // 2. Kreiranje termina

    const created = await createAvailability(
      freelancer.id,
      availabilitySchema.parse({
        zaposleniId: null,
        pocetak: "2099-01-15T10:00",
        kraj: "2099-01-15T11:00",
        jeDostupno: true,
      })
    );

    assert.equal(created.status, "created");

    if (created.status !== "created") {
      throw new Error("Termin nije kreiran.");
    }

    availabilityId = created.availability.id;

    console.log("2. Kreiranje termina: USPESNO");

    // 3. Pregled sopstvenih termina

    const myAvailability = await getMyAvailability(
      freelancer.id
    );

    assert.ok(
      myAvailability.some(
        (item) => item.id === availabilityId
      )
    );

    const found = await getAvailabilityById(
      availabilityId,
      freelancer.id
    );

    assert.equal(found?.id, availabilityId);

    console.log("3. Pregled termina: USPESNO");

    // 4. Zabrana preklapanja termina

    const overlap = await createAvailability(
      freelancer.id,
      {
        pocetak: "2099-01-15T10:30",
        kraj: "2099-01-15T11:30",
      }
    );

    if (overlap.status === "created") {
      await deleteAvailability(
        overlap.availability.id,
        freelancer.id
      );
    }

    assert.equal(overlap.status, "overlap");

    console.log("4. Zabrana preklapanja: USPESNO");

    // 5. Izmena termina

    const updated = await updateAvailability(
      availabilityId,
      freelancer.id,
      updateAvailabilitySchema.parse({
        kraj: "2099-01-15T12:00",
      })
    );

    assert.equal(updated.status, "updated");

    console.log("5. Izmena termina: USPESNO");

    // 6. Zabrana pristupa tudjem terminu

    const foreign = await getAvailabilityById(
      availabilityId,
      company.id
    );

    assert.equal(foreign, null);

    const foreignUpdate = await updateAvailability(
      availabilityId,
      company.id,
      { jeDostupno: false }
    );

    assert.equal(foreignUpdate.status, "not_found");

    const foreignDelete = await deleteAvailability(
      availabilityId,
      company.id
    );

    assert.equal(foreignDelete.status, "not_found");

    console.log("6. Zabrana tudjeg pristupa: USPESNO");

    // 7. Kreiranje testnog zaposlenog

    const [employee] = await db
      .insert(zaposleni)
      .values({
        providerProfileId: company.id,
        ime: "Test",
        prezime: "Zaposleni",
      })
      .returning();

    employeeId = employee.id;

    // 8. Samostalac ne moze imati zaposlenog

    const invalidEmployee = await createAvailability(
      freelancer.id,
      {
        zaposleniId: employeeId,
        pocetak: "2099-01-16T10:00",
        kraj: "2099-01-16T11:00",
      }
    );

    if (invalidEmployee.status === "created") {
      await deleteAvailability(
        invalidEmployee.availability.id,
        freelancer.id
      );
    }

    assert.equal(
      invalidEmployee.status,
      "employee_not_allowed"
    );

    console.log("7. Zabrana zaposlenog kod samostalca: USPESNO");

    // 9. Termin zaposlenog u preduzecu

    const employeeAvailability =
      await createAvailability(company.id, {
        zaposleniId: employeeId,
        pocetak: "2099-01-15T10:00",
        kraj: "2099-01-15T11:00",
      });

    assert.equal(
      employeeAvailability.status,
      "created"
    );

    if (employeeAvailability.status !== "created") {
      throw new Error("Termin zaposlenog nije kreiran.");
    }

    employeeAvailabilityId =
      employeeAvailability.availability.id;

    assert.equal(
      employeeAvailability.availability.zaposleniId,
      employeeId
    );

    console.log("8. Termin zaposlenog: USPESNO");

    // 10. Priprema testne rezervacije

    const [customer] = await db
      .insert(korisnici)
      .values({
        email: `test.booking.${crypto.randomUUID()}@example.com`,
        passwordHash: "TEST_ONLY_NOT_A_VALID_HASH",
        role: "KORISNIK",
      })
      .returning();

    customerId = customer.id;

    const [service] = await db
      .insert(servisi)
      .values({
        providerProfileId: freelancer.id,
        name: "Test usluga za rezervaciju",
        cena: "2000.00",
        durationMinutes: 120,
        kategorija: "Test",
        jeAktivan: true,
      })
      .returning();

    serviceId = service.id;

    const [booking] = await db
      .insert(bookings)
      .values({
        korisnikId: customerId,
        servisId: serviceId,
        providerProfileId: freelancer.id,
        dostupnostId: availabilityId,
        status: "POTVRDJENO",
        totalPrice: "2000.00",
      })
      .returning();

    bookingId = booking.id;

    // 11. Zabrana izmene rezervisanog termina

    const reservedUpdate = await updateAvailability(
      availabilityId,
      freelancer.id,
      { kraj: "2099-01-15T13:00" }
    );

    assert.equal(
      reservedUpdate.status,
      "has_bookings"
    );

    console.log("9. Zabrana izmene rezervisanog termina: USPESNO");

    // 12. Zabrana brisanja rezervisanog termina

    const reservedDelete = await deleteAvailability(
      availabilityId,
      freelancer.id
    );

    assert.equal(
      reservedDelete.status,
      "has_bookings"
    );

    console.log("10. Zabrana brisanja rezervisanog termina: USPESNO");

    // 13. Uklanjanje testne rezervacije

    await db
      .delete(bookings)
      .where(eq(bookings.id, bookingId));

    bookingId = undefined;

    // 14. Brisanje slobodnog termina

    const deleted = await deleteAvailability(
      availabilityId,
      freelancer.id
    );

    assert.equal(deleted.status, "deleted");

    const afterDelete = await getAvailabilityById(
      availabilityId,
      freelancer.id
    );

    assert.equal(afterDelete, null);

    availabilityId = undefined;

    console.log("11. Brisanje slobodnog termina: USPESNO");

    console.log("\nSVIH 11 GRUPA PROVERA JE PROSLO!");

  } finally {
    // Ciscenje testnih podataka

    if (bookingId !== undefined) {
      await db
        .delete(bookings)
        .where(eq(bookings.id, bookingId));
    }

    if (availabilityId !== undefined) {
      await db
        .delete(dostupnost)
        .where(eq(dostupnost.id, availabilityId));
    }

    if (employeeAvailabilityId !== undefined) {
      await db
        .delete(dostupnost)
        .where(
          eq(dostupnost.id, employeeAvailabilityId)
        );
    }

    if (employeeId !== undefined) {
      await db
        .delete(zaposleni)
        .where(eq(zaposleni.id, employeeId));
    }

    if (serviceId !== undefined) {
      await db
        .delete(servisi)
        .where(eq(servisi.id, serviceId));
    }

    if (customerId !== undefined) {
      await db
        .delete(korisnici)
        .where(eq(korisnici.id, customerId));
    }
  }
}

testAvailability()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Test nije uspeo:", error);
    process.exit(1);
  });