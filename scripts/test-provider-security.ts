import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";

import { db } from "../src/db";

import {
  korisnici,
  profilProvajdera,
  servisi,
  zaposleni,
  dostupnost,
  bookings,
} from "../src/db/schema";

import {
  handleDeleteService,
} from "../src/lib/api/services-api";

import {
  handleGetMyEmployees,
  handleUpdateEmployee,
  handleDeleteEmployee,
} from "../src/lib/api/employees-api";

import {
  handleCreateAvailability,
} from "../src/lib/api/availability-api";

const COMPANY_ROLE = "USLUZNO PREDUZECE";

function jsonRequest(method: string, data: unknown) {
  return new Request("http://localhost/api/test", {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

async function main() {
  const userIds: number[] = [];
  const providerIds: number[] = [];
  const employeeIds: number[] = [];
  const availabilityIds: number[] = [];
  const serviceIds: number[] = [];
  const bookingIds: number[] = [];

  // Kreiranje privremenog testnog preduzeća
  async function createCompany(name: string) {
    const [user] = await db
      .insert(korisnici)
      .values({
        email: `test.security.${randomUUID()}@example.com`,
        passwordHash: "TEST_ONLY_NOT_A_VALID_HASH",
        role: COMPANY_ROLE,
      })
      .returning();

    userIds.push(user.id);

    const [provider] = await db
      .insert(profilProvajdera)
      .values({
        korisnikId: user.id,
        provajderTip: COMPANY_ROLE,
        name,
      })
      .returning();

    providerIds.push(provider.id);

    return provider.id;
  }

  try {
    const companyA = await createCompany(
      "Test preduzeće A"
    );

    const companyB = await createCompany(
      "Test preduzeće B"
    );

    // Kreiranje testnog zaposlenog
    const [employee] = await db
      .insert(zaposleni)
      .values({
        providerProfileId: companyA,
        ime: "Test",
        prezime: "Zaposleni",
      })
      .returning();

    employeeIds.push(employee.id);

    // Kreiranje testne usluge
    const [service] = await db
      .insert(servisi)
      .values({
        providerProfileId: companyA,
        name: "Test usluga",
        opis: "Test zaštite rezervacija",
        cena: "3000.00",
        durationMinutes: 60,
        kategorija: "Test",
        jeAktivan: true,
      })
      .returning();

    serviceIds.push(service.id);

    // Kreiranje testnog termina
    const [slot] = await db
      .insert(dostupnost)
      .values({
        providerProfileId: companyA,
        zaposleniId: employee.id,
        pocetak: "2099-03-15T10:00",
        kraj: "2099-03-15T11:00",
        jeDostupno: false,
      })
      .returning();

    availabilityIds.push(slot.id);

    // Kreiranje testnog korisnika
    const [customer] = await db
      .insert(korisnici)
      .values({
        email: `test.customer.${randomUUID()}@example.com`,
        passwordHash: "TEST_ONLY_NOT_A_VALID_HASH",
        role: "KORISNIK",
      })
      .returning();

    userIds.push(customer.id);

    // Kreiranje testne rezervacije
    const [booking] = await db
      .insert(bookings)
      .values({
        korisnikId: customer.id,
        servisId: service.id,
        providerProfileId: companyA,
        dostupnostId: slot.id,
        status: "POTVRDJENO",
        totalPrice: "3000.00",
      })
      .returning();

    bookingIds.push(booking.id);

    // TEST 1: Brisanje usluge sa rezervacijom
    const protectedService =
      await handleDeleteService(
        String(service.id),
        companyA
      );

    assert.equal(protectedService.status, 409);

    const remainingServices = await db
      .select()
      .from(servisi)
      .where(eq(servisi.id, service.id));

    assert.equal(remainingServices.length, 1);

    console.log(
      "TEST 1: Zaštita usluge sa rezervacijom - USPEŠNO"
    );

    // TEST 2: Pregled tuđih zaposlenih
    const listResponse =
      await handleGetMyEmployees(
        companyB,
        COMPANY_ROLE
      );

    assert.equal(listResponse.status, 200);

    const employees = await listResponse.json();

    assert.ok(Array.isArray(employees));

    assert.equal(
      employees.some(
        (item: { id: number }) =>
          item.id === employee.id
      ),
      false
    );

    console.log(
      "TEST 2: Zaštita pregleda tuđih zaposlenih - USPEŠNO"
    );

    // TEST 3: Izmena tuđeg zaposlenog
    const forbiddenUpdate =
      await handleUpdateEmployee(
        jsonRequest("PATCH", {
          ime: "Nedozvoljena izmena",
        }),
        String(employee.id),
        companyB,
        COMPANY_ROLE
      );

    assert.equal(forbiddenUpdate.status, 404);

    const [unchangedEmployee] = await db
      .select()
      .from(zaposleni)
      .where(eq(zaposleni.id, employee.id));

    assert.equal(unchangedEmployee.ime, "Test");

    console.log(
      "TEST 3: Zaštita izmene tuđeg zaposlenog - USPEŠNO"
    );

    // TEST 4: Brisanje tuđeg zaposlenog
    const forbiddenDelete =
      await handleDeleteEmployee(
        String(employee.id),
        companyB,
        COMPANY_ROLE
      );

    assert.equal(forbiddenDelete.status, 404);

    const remainingEmployees = await db
      .select()
      .from(zaposleni)
      .where(eq(zaposleni.id, employee.id));

    assert.equal(remainingEmployees.length, 1);

    console.log(
      "TEST 4: Zaštita brisanja tuđeg zaposlenog - USPEŠNO"
    );

    // TEST 5: Dodeljivanje tuđeg zaposlenog
    const forbiddenAssignment =
      await handleCreateAvailability(
        jsonRequest("POST", {
          zaposleniId: employee.id,
          pocetak: "2099-03-16T10:00",
          kraj: "2099-03-16T11:00",
        }),
        companyB
      );

    if (forbiddenAssignment.status === 201) {
      const created = await forbiddenAssignment.json();
      availabilityIds.push(created.id);
    }

    assert.equal(forbiddenAssignment.status, 404);

    console.log(
      "TEST 5: Zabrana dodele tuđeg zaposlenog - USPEŠNO"
    );

    // TEST 6: Istovremeno kreiranje termina
    const responses = await Promise.all([
      handleCreateAvailability(
        jsonRequest("POST", {
          zaposleniId: null,
          pocetak: "2099-03-20T10:00",
          kraj: "2099-03-20T11:00",
        }),
        companyA
      ),

      handleCreateAvailability(
        jsonRequest("POST", {
          zaposleniId: null,
          pocetak: "2099-03-20T10:30",
          kraj: "2099-03-20T11:30",
        }),
        companyA
      ),
    ]);

    for (const response of responses) {
      if (response.status === 201) {
        const created = await response.json();
        availabilityIds.push(created.id);
      }
    }

    const statuses = responses
      .map((response) => response.status)
      .sort((a, b) => a - b);

    assert.deepEqual(statuses, [201, 409]);

    console.log(
      "TEST 6: Zaštita od istovremenog preklapanja termina - USPEŠNO"
    );

    console.log(
      "\nSVI DODATNI TESTOVI ZAŠTITE SU USPEŠNI!"
    );
  } finally {
    // Brisanje isključivo podataka kreiranih testom

    for (const id of bookingIds) {
      await db
        .delete(bookings)
        .where(eq(bookings.id, id));
    }

    for (const id of availabilityIds) {
      await db
        .delete(dostupnost)
        .where(eq(dostupnost.id, id));
    }

    for (const id of employeeIds) {
      await db
        .delete(zaposleni)
        .where(eq(zaposleni.id, id));
    }

    for (const id of serviceIds) {
      await db
        .delete(servisi)
        .where(eq(servisi.id, id));
    }

    for (const id of providerIds) {
      await db
        .delete(profilProvajdera)
        .where(eq(profilProvajdera.id, id));
    }

    for (const id of userIds) {
      await db
        .delete(korisnici)
        .where(eq(korisnici.id, id));
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("TEST NIJE USPEO:", error);
    process.exit(1);
  });