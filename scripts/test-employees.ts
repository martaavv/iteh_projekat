import { db } from "../src/db";

import {
  korisnici,
  profilProvajdera,
  servisi,
  dostupnost,
  bookings,
} from "../src/db/schema";

import { eq, and } from "drizzle-orm";
import assert from "node:assert/strict";

import {
  createEmployee,
  getMyEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} from "../src/lib/validations/employee.repository";

import {
  createAvailability,
} from "../src/lib/validations/availability.repository";

async function testEmployees() {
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
    .where(
      and(
        eq(korisnici.email, "test.preduzece@example.com"),
        eq(korisnici.role, "USLUZNO PREDUZECE"),
        eq(
          profilProvajdera.provajderTip,
          "USLUZNO PREDUZECE"
        )
      )
    );

  if (!provider) {
    throw new Error("Testno preduzeće nije pronađeno.");
  }

  const providerId = provider.id;

  let employeeId: number | undefined;
  let availabilityId: number | undefined;
  let serviceId: number | undefined;
  let bookingId: number | undefined;

  try {
    const created = await createEmployee(providerId, {
      ime: "Marko",
      prezime: "Markovic",
      email: "test.radnik@example.com",
      telefon: "0601234567",
    });

    assert.ok(created);
    employeeId = created.id;

    assert.equal(created.providerProfileId, providerId);
    assert.equal(created.active, true);

    console.log("1. Dodavanje zaposlenog: USPESNO");

    const employees = await getMyEmployees(providerId);

    assert.ok(
      employees.some((e) => e.id === employeeId)
    );

    console.log("2. Pregled zaposlenih: USPESNO");

    const found = await getEmployeeById(
      employeeId,
      providerId
    );

    assert.equal(found?.id, employeeId);

    console.log("3. Pronalaženje zaposlenog: USPESNO");

    const updated = await updateEmployee(
      employeeId,
      providerId,
      {
        ime: "Petar",
        telefon: "0619876543",
      }
    );

    assert.equal(updated.status, "updated");
    assert.equal(updated.employee?.ime, "Petar");
    assert.equal(updated.employee?.telefon, "0619876543");

    console.log("4. Izmena zaposlenog: USPESNO");

    const deactivated = await updateEmployee(
      employeeId,
      providerId,
      {
        active: false,
      }
    );

    assert.equal(deactivated.status, "updated");
    assert.equal(deactivated.employee?.active, false);

    const inactiveEmployee = await getEmployeeById(
      employeeId,
      providerId
    );

    assert.equal(inactiveEmployee?.active, false);

    console.log("5. Deaktivacija zaposlenog: USPESNO");

    const rejectedAvailability = await createAvailability(
      providerId,
      {
        zaposleniId: employeeId,
        pocetak: "2099-01-15T09:00",
        kraj: "2099-01-15T10:00",
      }
    );

    assert.equal(
      rejectedAvailability.status,
      "employee_inactive"
    );

    console.log(
      "6. Zabrana termina neaktivnom zaposlenom: USPESNO"
    );

    const activated = await updateEmployee(
      employeeId,
      providerId,
      {
        active: true,
      }
    );

    assert.equal(activated.status, "updated");
    assert.equal(activated.employee?.active, true);

    console.log("7. Ponovna aktivacija: USPESNO");

    const slot = await createAvailability(
      providerId,
      {
        zaposleniId: employeeId,
        pocetak: "2099-01-15T09:00",
        kraj: "2099-01-15T10:00",
      }
    );

    assert.equal(slot.status, "created");

    if (slot.status !== "created") {
      throw new Error("Kreiranje termina nije uspelo.");
    }

    availabilityId = slot.availability.id;

    console.log(
      "8. Dodela termina aktivnom zaposlenom: USPESNO"
    );

    const [service] = await db
      .insert(servisi)
      .values({
        providerProfileId: providerId,
        name: "Test deaktivacije",
        opis: "Privremena testna usluga",
        cena: "1000.00",
        durationMinutes: 60,
        kategorija: "Ostalo",
        jeAktivan: true,
      })
      .returning();

    serviceId = service.id;

    const [booking] = await db
      .insert(bookings)
      .values({
        korisnikId: provider.korisnikId,
        servisId: serviceId,
        providerProfileId: providerId,
        dostupnostId: availabilityId,
        status: "POTVRDJENO",
        totalPrice: "1000.00",
      })
      .returning();

    bookingId = booking.id;

    await db
      .update(dostupnost)
      .set({ jeDostupno: false })
      .where(eq(dostupnost.id, availabilityId));

    const blockedDeactivation = await updateEmployee(
      employeeId,
      providerId,
      {
        active: false,
      }
    );

    assert.equal(
      blockedDeactivation.status,
      "has_active_bookings"
    );

    const stillActive = await getEmployeeById(
      employeeId,
      providerId
    );

    assert.equal(stillActive?.active, true);

    console.log(
      "9. Zabrana deaktivacije uz aktivnu rezervaciju: USPESNO"
    );

    await db
      .update(bookings)
      .set({ status: "OTKAZANO" })
      .where(eq(bookings.id, bookingId));

    const afterCancellation = await updateEmployee(
      employeeId,
      providerId,
      {
        active: false,
      }
    );

    assert.equal(afterCancellation.status, "updated");
    assert.equal(afterCancellation.employee?.active, false);

    console.log(
      "10. Deaktivacija nakon otkazivanja rezervacije: USPESNO"
    );

    const blockedDeletion = await deleteEmployee(
      employeeId,
      providerId
    );

    assert.equal(
      blockedDeletion.status,
      "has_availability"
    );

    console.log(
      "11. Zabrana brisanja zaposlenog sa istorijom: USPESNO"
    );

    await db
      .delete(bookings)
      .where(eq(bookings.id, bookingId));

    bookingId = undefined;

    await db
      .delete(dostupnost)
      .where(eq(dostupnost.id, availabilityId));

    availabilityId = undefined;

    await db
      .delete(servisi)
      .where(eq(servisi.id, serviceId));

    serviceId = undefined;

    const deleted = await deleteEmployee(
      employeeId,
      providerId
    );

    assert.equal(deleted.status, "deleted");

    const afterDelete = await getEmployeeById(
      employeeId,
      providerId
    );

    assert.equal(afterDelete, null);

    employeeId = undefined;

    console.log("12. Brisanje zaposlenog: USPESNO");

    console.log("\nSVIH 12 TESTOVA JE PROSLO!");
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

    if (serviceId !== undefined) {
      await db
        .delete(servisi)
        .where(eq(servisi.id, serviceId));
    }

    if (employeeId !== undefined) {
      await deleteEmployee(employeeId, providerId);
    }
  }
}

testEmployees()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Test nije uspeo:", error);
    process.exit(1);
  });