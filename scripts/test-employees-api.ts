import assert from "node:assert/strict";
import { db } from "../src/db";
import {
  korisnici,
  profilProvajdera,
  zaposleni,
  dostupnost,
} from "../src/db/schema";
import { eq } from "drizzle-orm";

import {
  handleCreateEmployee,
  handleGetMyEmployees,
  handleUpdateEmployee,
  handleDeleteEmployee,
} from "../src/lib/api/employees-api";

function jsonRequest(
  method: string,
  data: unknown
) {
  return new Request(
    "http://localhost/api/employees",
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
      role: korisnici.role,
    })
    .from(profilProvajdera)
    .innerJoin(
      korisnici,
      eq(
        profilProvajdera.korisnikId,
        korisnici.id
      )
    )
    .where(eq(korisnici.email, email));

  if (!provider) {
    throw new Error(
      `Testni profil nije pronađen: ${email}`
    );
  }

  return provider;
}

async function main() {
  const company = await findProvider(
    "test.preduzece@example.com"
  );

  const freelancer = await findProvider(
    "test.provajder@example.com"
  );

  assert.equal(company.role, "USLUZNO PREDUZECE");
  assert.equal(freelancer.role, "SAMOSTALAC");

  let employeeId: number | undefined;
  let availabilityId: number | undefined;

  const employeeData = {
    ime: "Marko",
    prezime: "Marković",
    email: "test.zaposleni@example.com",
    telefon: "0601234567",
  };

  try {
    // TEST 1: Dodavanje zaposlenog
    const createResponse = await handleCreateEmployee(
      jsonRequest("POST", employeeData),
      company.id,
      company.role
    );

    assert.equal(createResponse.status, 201);

    const created = await createResponse.json();

    employeeId = created.id;

    assert.ok(employeeId);
    assert.equal(created.ime, "Marko");

    console.log(
      "TEST 1: Dodavanje zaposlenog - USPEŠNO"
    );

    // TEST 2: Pregled zaposlenih
    const listResponse = await handleGetMyEmployees(
      company.id,
      company.role
    );

    assert.equal(listResponse.status, 200);

    const employees = await listResponse.json();

    assert.ok(
      employees.some(
        (employee: { id: number }) =>
          employee.id === employeeId
      )
    );

    console.log(
      "TEST 2: Pregled zaposlenih - USPEŠNO"
    );

    // TEST 3: Izmena zaposlenog
    const updateResponse = await handleUpdateEmployee(
      jsonRequest("PATCH", {
        ime: "Petar",
      }),
      String(employeeId),
      company.id,
      company.role
    );

    assert.equal(updateResponse.status, 200);

    const updated = await updateResponse.json();

    assert.equal(updated.ime, "Petar");

    console.log(
      "TEST 3: Izmena zaposlenog - USPEŠNO"
    );

    // TEST 4: Neispravni podaci
    const invalidResponse = await handleCreateEmployee(
      jsonRequest("POST", {
        ...employeeData,
        ime: "",
        email: "neispravan-email",
      }),
      company.id,
      company.role
    );

    assert.equal(invalidResponse.status, 400);

    console.log(
      "TEST 4: Validacija podataka - USPEŠNO"
    );

    // TEST 5: Neispravan ID
    const invalidIdResponse =
      await handleUpdateEmployee(
        jsonRequest("PATCH", {
          ime: "Petar",
        }),
        "abc",
        company.id,
        company.role
      );

    assert.equal(invalidIdResponse.status, 400);

    console.log(
      "TEST 5: Validacija ID-ja - USPEŠNO"
    );

    // TEST 6: Samostalac ne može da dodaje zaposlene
    const forbiddenCreate =
      await handleCreateEmployee(
        jsonRequest("POST", employeeData),
        freelancer.id,
        freelancer.role
      );

    assert.equal(forbiddenCreate.status, 403);

    console.log(
      "TEST 6: Zabrana dodavanja za samostalca - USPEŠNO"
    );

    // TEST 7: Samostalac ne može da pregleda zaposlene
    const forbiddenList =
      await handleGetMyEmployees(
        freelancer.id,
        freelancer.role
      );

    assert.equal(forbiddenList.status, 403);

    console.log(
      "TEST 7: Zabrana pregleda za samostalca - USPEŠNO"
    );

    // TEST 8: Samostalac ne može da menja zaposlene
    const forbiddenUpdate =
      await handleUpdateEmployee(
        jsonRequest("PATCH", {
          ime: "Nedozvoljena izmena",
        }),
        String(employeeId),
        freelancer.id,
        freelancer.role
      );

    assert.equal(forbiddenUpdate.status, 403);

    console.log(
      "TEST 8: Zabrana izmene za samostalca - USPEŠNO"
    );

    // TEST 9: Samostalac ne može da briše zaposlene
    const forbiddenDelete =
      await handleDeleteEmployee(
        String(employeeId),
        freelancer.id,
        freelancer.role
      );

    assert.equal(forbiddenDelete.status, 403);

    console.log(
      "TEST 9: Zabrana brisanja za samostalca - USPEŠNO"
    );

    // TEST 10: Zaštita zaposlenog sa povezanim terminom
    const [slot] = await db
      .insert(dostupnost)
      .values({
        providerProfileId: company.id,
        zaposleniId: employeeId,
        pocetak: "2099-01-15T10:00",
        kraj: "2099-01-15T11:00",
        jeDostupno: true,
      })
      .returning();

    availabilityId = slot.id;

    const protectedDelete =
      await handleDeleteEmployee(
        String(employeeId),
        company.id,
        company.role
      );

    assert.equal(protectedDelete.status, 409);

    console.log(
      "TEST 10: Zaštita zaposlenog sa terminom - USPEŠNO"
    );

    // Uklanjanje testnog termina
    await db
      .delete(dostupnost)
      .where(eq(dostupnost.id, availabilityId));

    availabilityId = undefined;

    // TEST 11: Brisanje zaposlenog
    const deleteResponse =
      await handleDeleteEmployee(
        String(employeeId),
        company.id,
        company.role
      );

    assert.equal(deleteResponse.status, 200);

    const remaining = await db
      .select()
      .from(zaposleni)
      .where(eq(zaposleni.id, employeeId));

    assert.equal(remaining.length, 0);

    employeeId = undefined;

    console.log(
      "TEST 11: Brisanje zaposlenog - USPEŠNO"
    );

    console.log(
      "\nSVI API TESTOVI ZA ZAPOSLENE SU USPEŠNI!"
    );
  } finally {
    if (availabilityId !== undefined) {
      await db
        .delete(dostupnost)
        .where(eq(dostupnost.id, availabilityId));
    }

    if (employeeId !== undefined) {
      await db
        .delete(zaposleni)
        .where(eq(zaposleni.id, employeeId));
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("TEST NIJE USPEO:", error);
    process.exit(1);
  });