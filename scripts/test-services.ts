import { db } from "../src/db";
import {
  korisnici,
  profilProvajdera,
} from "../src/db/schema";
import { eq } from "drizzle-orm";
import assert from "node:assert/strict";

import {
  createService,
  getMyServices,
  getServiceById,
  updateService,
  deleteService,
} from "../src/lib/validations/services/service.repository";

async function testServices() {
  const [provider] = await db
    .select({ id: profilProvajdera.id })
    .from(profilProvajdera)
    .innerJoin(
      korisnici,
      eq(profilProvajdera.korisnikId, korisnici.id)
    )
    .where(
      eq(korisnici.email, "test.provajder@example.com")
    );

  if (!provider) {
    throw new Error("Testni provajder nije pronadjen.");
  }

  const providerId = provider.id;

  let serviceId: number | undefined;

  try {
    // 1. Dodavanje usluge
    const created = await createService(providerId, {
      name: "Test usluga",
      opis: "Opis testne usluge",
      cena: 2500,
      durationMinutes: 60,
      kategorija: "Test kategorija",
    });

    assert.ok(created);
    serviceId = created.id;
    assert.equal(created.providerProfileId, providerId);
    console.log("1. Dodavanje usluge: USPESNO");

    // 2. Pregled sopstvenih usluga
    const services = await getMyServices(providerId);

    assert.ok(services.some((s) => s.id === serviceId));
    console.log("2. Pregled usluga: USPESNO");

    // 3. Pronalaženje pojedinačne usluge
    const found = await getServiceById(
      serviceId,
      providerId
    );

    assert.equal(found?.id, serviceId);
    console.log("3. Pronalaženje usluge: USPESNO");

    // 4. Izmena usluge
    const updated = await updateService(
      serviceId,
      providerId,
      {
        cena: 3500,
        name: "Izmenjena test usluga",
      }
    );

    assert.equal(updated?.cena, "3500.00");
    assert.equal(updated?.name, "Izmenjena test usluga");
    console.log("4. Izmena usluge: USPESNO");

    // 5. Brisanje usluge
    const deleted = await deleteService(
      serviceId,
      providerId
    );

    assert.equal(deleted.status, "deleted");

    const afterDelete = await getServiceById(
      serviceId,
      providerId
    );

    assert.equal(afterDelete, null);
    serviceId = undefined;

    console.log("5. Brisanje usluge: USPESNO");

    console.log("\nSVIH 5 TESTOVA JE PROSLO!");
  } finally {
    if (serviceId !== undefined) {
      await deleteService(serviceId, providerId);
    }
  }
}

testServices()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Test nije uspeo:", error);
    process.exit(1);
  });