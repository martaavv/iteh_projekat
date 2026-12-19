import { db } from "../src/db";
import {
  korisnici,
  profilProvajdera,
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

async function testEmployees() {
  const [provider] = await db
    .select({ id: profilProvajdera.id })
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
    throw new Error("Testno preduzece nije pronadjeno.");
  }

  const providerId = provider.id;
  let employeeId: number | undefined;

  try {
    // 1. Dodavanje zaposlenog
    const created = await createEmployee(providerId, {
      ime: "Marko",
      prezime: "Markovic",
      email: "test.radnik@example.com",
      telefon: "0601234567",
    });

    assert.ok(created);
    employeeId = created.id;
    assert.equal(created.providerProfileId, providerId);

    console.log("1. Dodavanje zaposlenog: USPESNO");

    // 2. Pregled zaposlenih
    const employees = await getMyEmployees(providerId);

    assert.ok(
      employees.some((e) => e.id === employeeId)
    );

    console.log("2. Pregled zaposlenih: USPESNO");

    // 3. Pronalaženje zaposlenog
    const found = await getEmployeeById(
      employeeId,
      providerId
    );

    assert.equal(found?.id, employeeId);

    console.log("3. Pronalaženje zaposlenog: USPESNO");

    // 4. Izmena zaposlenog
    const updated = await updateEmployee(
      employeeId,
      providerId,
      {
        ime: "Petar",
        telefon: "0619876543",
      }
    );

    assert.equal(updated?.ime, "Petar");
    assert.equal(updated?.telefon, "0619876543");

    console.log("4. Izmena zaposlenog: USPESNO");

    // 5. Brisanje zaposlenog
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

    console.log("5. Brisanje zaposlenog: USPESNO");

    console.log("\nSVIH 5 TESTOVA JE PROSLO!");
  } finally {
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