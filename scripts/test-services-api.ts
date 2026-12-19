import assert from "node:assert/strict";
import { db } from "../src/db";
import {
  korisnici,
  profilProvajdera,
  servisi,
} from "../src/db/schema";
import { eq } from "drizzle-orm";

import {
  handleCreateService,
  handleGetMyServices,
  handleGetService,
  handleUpdateService,
  handleDeleteService,
} from "../src/lib/api/services-api";

function jsonRequest(
  method: string,
  data: unknown
) {
  return new Request(
    "http://localhost/api/services",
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

  return provider.id;
}

async function main() {
  const providerId = await findProvider(
    "test.provajder@example.com"
  );

  const otherProviderId = await findProvider(
    "test.preduzece@example.com"
  );

  let serviceId: number | undefined;

  const serviceData = {
    name: "Test API usluga",
    opis: "Usluga za testiranje API funkcija.",
    cena: 2500,
    durationMinutes: 60,
    kategorija: "Test kategorija",
  };

  try {
    // TEST 1: Kreiranje usluge
    const createResponse = await handleCreateService(
      jsonRequest("POST", serviceData),
      providerId
    );

    assert.equal(createResponse.status, 201);

    const created = await createResponse.json();
    serviceId = created.id;

    assert.ok(serviceId);
    assert.equal(created.name, serviceData.name);

    console.log("TEST 1: Kreiranje usluge - USPEŠNO");

    // TEST 2: Pregled sopstvenih usluga
    const listResponse = await handleGetMyServices(
      providerId
    );

    assert.equal(listResponse.status, 200);

    const services = await listResponse.json();

    assert.ok(
      services.some(
        (service: { id: number }) =>
          service.id === serviceId
      )
    );

    console.log("TEST 2: Pregled usluga - USPEŠNO");

    // TEST 3: Pregled pojedinačne usluge
    const getResponse = await handleGetService(
      String(serviceId),
      providerId
    );

    assert.equal(getResponse.status, 200);

    const service = await getResponse.json();

    assert.equal(service.id, serviceId);

    console.log("TEST 3: Pregled jedne usluge - USPEŠNO");

    // TEST 4: Izmena usluge
    const updateResponse = await handleUpdateService(
      jsonRequest("PATCH", {
        name: "Izmenjena test usluga",
        cena: 3500,
      }),
      String(serviceId),
      providerId
    );

    assert.equal(updateResponse.status, 200);

    const updated = await updateResponse.json();

    assert.equal(
      updated.name,
      "Izmenjena test usluga"
    );

    assert.equal(updated.cena, "3500.00");

    console.log("TEST 4: Izmena usluge - USPEŠNO");

    // TEST 5: Neispravni podaci
    const invalidResponse = await handleCreateService(
      jsonRequest("POST", {
        ...serviceData,
        cena: -100,
      }),
      providerId
    );

    assert.equal(invalidResponse.status, 400);

    console.log("TEST 5: Validacija podataka - USPEŠNO");

    // TEST 6: Neispravan ID
    const invalidIdResponse = await handleGetService(
      "abc",
      providerId
    );

    assert.equal(invalidIdResponse.status, 400);

    console.log("TEST 6: Validacija ID-ja - USPEŠNO");

    // TEST 7: Pristup tuđoj usluzi
    const forbiddenGet = await handleGetService(
      String(serviceId),
      otherProviderId
    );

    assert.equal(forbiddenGet.status, 404);

    console.log("TEST 7: Zaštita pregleda - USPEŠNO");

    // TEST 8: Izmena tuđe usluge
    const forbiddenUpdate = await handleUpdateService(
      jsonRequest("PATCH", {
        name: "Nedozvoljena izmena",
      }),
      String(serviceId),
      otherProviderId
    );

    assert.equal(forbiddenUpdate.status, 404);

    console.log("TEST 8: Zaštita izmene - USPEŠNO");

    // TEST 9: Brisanje tuđe usluge
    const forbiddenDelete = await handleDeleteService(
      String(serviceId),
      otherProviderId
    );

    assert.equal(forbiddenDelete.status, 404);

    console.log("TEST 9: Zaštita brisanja - USPEŠNO");

    // TEST 10: Neispravan JSON
    const invalidJsonRequest = new Request(
      "http://localhost/api/services",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: "{neispravan json",
      }
    );

    const invalidJsonResponse =
      await handleCreateService(
        invalidJsonRequest,
        providerId
      );

    assert.equal(invalidJsonResponse.status, 400);

    console.log("TEST 10: Obrada JSON greške - USPEŠNO");

    // TEST 11: Brisanje sopstvene usluge
    const deleteResponse = await handleDeleteService(
      String(serviceId),
      providerId
    );

    assert.equal(deleteResponse.status, 200);

    const deletedResponse = await handleGetService(
      String(serviceId),
      providerId
    );

    assert.equal(deletedResponse.status, 404);

    serviceId = undefined;

    console.log("TEST 11: Brisanje usluge - USPEŠNO");

    console.log(
      "\nSVI API TESTOVI ZA USLUGE SU USPEŠNI!"
    );
  } finally {
    if (serviceId !== undefined) {
      await db
        .delete(servisi)
        .where(eq(servisi.id, serviceId));
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("TEST NIJE USPEO:", error);
    process.exit(1);
  });