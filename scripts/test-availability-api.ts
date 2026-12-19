import assert from "node:assert/strict";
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
import { randomUUID } from "node:crypto";

import {
  handleCreateAvailability,
  handleGetMyAvailability,
  handleUpdateAvailability,
  handleDeleteAvailability,
} from "../src/lib/api/availability-api";

function jsonRequest(method: string, data: unknown) {
  return new Request(
    "http://localhost/api/availability",
    {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );
}

async function findProvider(email: string) {
  const [provider] = await db
    .select({
      id: profilProvajdera.id,
    })
    .from(profilProvajdera)
    .innerJoin(
      korisnici,
      eq(profilProvajdera.korisnikId, korisnici.id)
    )
    .where(eq(korisnici.email, email));

  if (!provider) {
    throw new Error(
      `Testni profil nije pronađen: ${email}`
    );
  }

  return provider.id;
}

async function main() {
  const freelancerId = await findProvider(
    "test.provajder@example.com"
  );

  const companyId = await findProvider(
    "test.preduzece@example.com"
  );

  let availabilityId: number | undefined;
  let companyAvailabilityId: number | undefined;
  let employeeId: number | undefined;
  let customerId: number | undefined;
  let serviceId: number | undefined;
  let bookingId: number | undefined;

  const availabilityData = {
    zaposleniId: null,
    pocetak: "2099-02-15T10:00",
    kraj: "2099-02-15T11:00",
  };

  try {
    // TEST 1: Kreiranje termina
    const createResponse =
      await handleCreateAvailability(
        jsonRequest("POST", availabilityData),
        freelancerId
      );

    assert.equal(createResponse.status, 201);

    const created = await createResponse.json();

    availabilityId = created.id;

    assert.ok(availabilityId);
    assert.equal(created.jeDostupno, true);
    assert.equal(created.zaposleniId, null);

    console.log(
      "TEST 1: Kreiranje termina - USPEŠNO"
    );

    // TEST 2: Pregled sopstvenih termina
    const listResponse =
      await handleGetMyAvailability(freelancerId);

    assert.equal(listResponse.status, 200);

    const slots = await listResponse.json();

    assert.ok(
      slots.some(
        (slot: { id: number }) =>
          slot.id === availabilityId
      )
    );

    console.log(
      "TEST 2: Pregled termina - USPEŠNO"
    );

    // TEST 3: Neispravno vreme
    const invalidResponse =
      await handleCreateAvailability(
        jsonRequest("POST", {
          ...availabilityData,
          kraj: "2099-02-15T09:00",
        }),
        freelancerId
      );

    assert.equal(invalidResponse.status, 400);

    console.log(
      "TEST 3: Validacija vremena - USPEŠNO"
    );

    // TEST 4: Preklapanje termina
    const overlapResponse =
      await handleCreateAvailability(
        jsonRequest("POST", {
          zaposleniId: null,
          pocetak: "2099-02-15T10:30",
          kraj: "2099-02-15T11:30",
        }),
        freelancerId
      );

    assert.equal(overlapResponse.status, 409);

    console.log(
      "TEST 4: Zabrana preklapanja - USPEŠNO"
    );

    // TEST 5: Izmena termina
    const updateResponse =
      await handleUpdateAvailability(
        jsonRequest("PATCH", {
          kraj: "2099-02-15T12:00",
        }),
        String(availabilityId),
        freelancerId
      );

    assert.equal(updateResponse.status, 200);

    const updated = await updateResponse.json();

    assert.equal(updated.id, availabilityId);

    assert.equal(
      updated.kraj.replace(" ", "T").slice(0, 16),
      "2099-02-15T12:00"
    );

    console.log(
      "TEST 5: Izmena termina - USPEŠNO"
    );

    // TEST 6: Neispravan ID
    const invalidIdResponse =
      await handleDeleteAvailability(
        "abc",
        freelancerId
      );

    assert.equal(invalidIdResponse.status, 400);

    console.log(
      "TEST 6: Validacija ID-ja - USPEŠNO"
    );

    // TEST 7: Izmena tuđeg termina
    const forbiddenUpdate =
      await handleUpdateAvailability(
        jsonRequest("PATCH", {
          kraj: "2099-02-15T13:00",
        }),
        String(availabilityId),
        companyId
      );

    assert.equal(forbiddenUpdate.status, 404);

    console.log(
      "TEST 7: Zaštita izmene tuđeg termina - USPEŠNO"
    );

    // TEST 8: Brisanje tuđeg termina
    const forbiddenDelete =
      await handleDeleteAvailability(
        String(availabilityId),
        companyId
      );

    assert.equal(forbiddenDelete.status, 404);

    console.log(
      "TEST 8: Zaštita brisanja tuđeg termina - USPEŠNO"
    );

    // TEST 9: Ručna promena statusa dostupnosti
    const manualStatusResponse =
      await handleUpdateAvailability(
        jsonRequest("PATCH", {
          jeDostupno: false,
        }),
        String(availabilityId),
        freelancerId
      );

    assert.equal(manualStatusResponse.status, 400);

    const manualCreateResponse =
      await handleCreateAvailability(
        jsonRequest("POST", {
          zaposleniId: null,
          pocetak: "2099-02-16T10:00",
          kraj: "2099-02-16T11:00",
          jeDostupno: false,
        }),
        freelancerId
      );

    assert.equal(manualCreateResponse.status, 400);

    console.log(
      "TEST 9: Zabrana ručne promene statusa - USPEŠNO"
    );

    // Kreiranje testnog zaposlenog
    const [employee] = await db
      .insert(zaposleni)
      .values({
        providerProfileId: companyId,
        ime: "Test",
        prezime: "Zaposleni",
      })
      .returning();

    employeeId = employee.id;

    // TEST 10: Samostalac ne može da dodeli zaposlenog
    const forbiddenEmployee =
      await handleCreateAvailability(
        jsonRequest("POST", {
          zaposleniId: employeeId,
          pocetak: "2099-02-15T14:00",
          kraj: "2099-02-15T15:00",
        }),
        freelancerId
      );

    assert.equal(forbiddenEmployee.status, 403);

    console.log(
      "TEST 10: Zabrana dodele zaposlenog samostalcu - USPEŠNO"
    );

    // TEST 11: Preduzeće dodeljuje svog zaposlenog
    const companyResponse =
      await handleCreateAvailability(
        jsonRequest("POST", {
          zaposleniId: employeeId,
          pocetak: "2099-02-15T14:00",
          kraj: "2099-02-15T15:00",
        }),
        companyId
      );

    assert.equal(companyResponse.status, 201);

    const companySlot = await companyResponse.json();

    companyAvailabilityId = companySlot.id;

    assert.ok(companyAvailabilityId);
    assert.equal(companySlot.zaposleniId, employeeId);

    console.log(
      "TEST 11: Dodela zaposlenog terminu - USPEŠNO"
    );

    // Kreiranje testnog korisnika
    const [customer] = await db
      .insert(korisnici)
      .values({
        email: `test.api.${randomUUID()}@example.com`,
        passwordHash: "TEST_ONLY_NOT_A_VALID_HASH",
        role: "KORISNIK",
      })
      .returning();

    customerId = customer.id;

    // Kreiranje testne usluge
    const [service] = await db
      .insert(servisi)
      .values({
        providerProfileId: freelancerId,
        name: "Test usluga za rezervaciju",
        opis: "Test zaštite rezervisanog termina",
        cena: "2000.00",
        durationMinutes: 120,
        kategorija: "Test",
        jeAktivan: true,
      })
      .returning();

    serviceId = service.id;

    // Kreiranje testne rezervacije
    const [booking] = await db
      .insert(bookings)
      .values({
        korisnikId: customerId,
        servisId: serviceId,
        providerProfileId: freelancerId,
        dostupnostId: availabilityId,
        status: "POTVRDJENO",
        totalPrice: "2000.00",
      })
      .returning();

    bookingId = booking.id;

    // TEST 12: Izmena rezervisanog termina
    const bookedUpdate =
      await handleUpdateAvailability(
        jsonRequest("PATCH", {
          kraj: "2099-02-15T13:00",
        }),
        String(availabilityId),
        freelancerId
      );

    assert.equal(bookedUpdate.status, 409);

    console.log(
      "TEST 12: Zaštita izmene rezervisanog termina - USPEŠNO"
    );

    // TEST 13: Brisanje rezervisanog termina
    const bookedDelete =
      await handleDeleteAvailability(
        String(availabilityId),
        freelancerId
      );

    assert.equal(bookedDelete.status, 409);

    console.log(
      "TEST 13: Zaštita brisanja rezervisanog termina - USPEŠNO"
    );

    // Uklanjanje testne rezervacije
    await db
      .delete(bookings)
      .where(eq(bookings.id, bookingId));

    bookingId = undefined;

    // TEST 14: Brisanje slobodnog termina
    const deleteResponse =
      await handleDeleteAvailability(
        String(availabilityId),
        freelancerId
      );

    assert.equal(deleteResponse.status, 200);

    const remaining = await db
      .select()
      .from(dostupnost)
      .where(eq(dostupnost.id, availabilityId));

    assert.equal(remaining.length, 0);

    availabilityId = undefined;

    console.log(
      "TEST 14: Brisanje termina - USPEŠNO"
    );

    console.log(
      "\nSVI API TESTOVI ZA DOSTUPNOST SU USPEŠNI!"
    );
  } finally {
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

    if (companyAvailabilityId !== undefined) {
      await db
        .delete(dostupnost)
        .where(eq(dostupnost.id, companyAvailabilityId));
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

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("TEST NIJE USPEO:", error);
    process.exit(1);
  });