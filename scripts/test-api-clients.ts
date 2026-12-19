import assert from "node:assert/strict";

import {
  apiRequest,
  ApiError,
} from "../src/lib/api/api-client";

import {
  getMyServices,
  createService,
  updateService,
  deleteService,
} from "../src/lib/api/services-client";

import {
  getMyEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from "../src/lib/api/employees-client";

import {
  getMyAvailability,
  createAvailability,
  updateAvailability,
  deleteAvailability,
} from "../src/lib/api/availability-client";

const originalFetch = globalThis.fetch;

function mockFetch(
  expectedUrl: string,
  expectedMethod: string,
  responseData: unknown,
  status = 200,
  expectedBody?: unknown
) {
  let called = false;

  globalThis.fetch = async (input, options) => {
    called = true;

    assert.equal(String(input), expectedUrl);

    assert.equal(
      options?.method ?? "GET",
      expectedMethod
    );

    assert.equal(
      options?.credentials,
      "same-origin"
    );

    const headers = new Headers(options?.headers);

    assert.equal(
      headers.get("Accept"),
      "application/json"
    );

    if (expectedBody !== undefined) {
      assert.equal(
        headers.get("Content-Type"),
        "application/json"
      );

      assert.deepEqual(
        JSON.parse(String(options?.body)),
        expectedBody
      );
    }

    return new Response(
      JSON.stringify(responseData),
      {
        status,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  };

  return () => assert.equal(called, true);
}

async function main() {
  try {
    // TEST 1: Pregled usluga i normalizacija

    const serviceResponse = {
      id: 1,
      providerProfileId: 10,
      name: "Test usluga",
      opis: null,
      cena: "2500.00",
      durationMinutes: 60,
      kategorija: "Test",
      jeAktivan: true,
    };

    let verify = mockFetch(
      "/api/services/mine",
      "GET",
      [serviceResponse]
    );

    const services = await getMyServices();

    verify();

    assert.equal(services.length, 1);
    assert.equal(services[0].cena, 2500);
    assert.equal(services[0].opis, "");

    console.log("TEST 1: Pregled usluga - USPEŠNO");

    // TEST 2: Dodavanje usluge

    const serviceData = {
      name: "Test usluga",
      opis: "Opis usluge",
      cena: 2500,
      durationMinutes: 60,
      kategorija: "Test",
    };

    verify = mockFetch(
      "/api/services",
      "POST",
      serviceResponse,
      201,
      serviceData
    );

    const service = await createService(serviceData);

    verify();
    assert.equal(service.id, 1);

    console.log("TEST 2: Dodavanje usluge - USPEŠNO");

    // TEST 3: Izmena usluge

    verify = mockFetch(
      "/api/services/1",
      "PATCH",
      {
        ...serviceResponse,
        cena: "3500.00",
      },
      200,
      { cena: 3500 }
    );

    const updatedService = await updateService(
      1,
      { cena: 3500 }
    );

    verify();
    assert.equal(updatedService.cena, 3500);

    console.log("TEST 3: Izmena usluge - USPEŠNO");

    // TEST 4: Brisanje usluge

    verify = mockFetch(
      "/api/services/1",
      "DELETE",
      { message: "Usluga je obrisana." }
    );

    await deleteService(1);
    verify();

    console.log("TEST 4: Brisanje usluge - USPEŠNO");

    // TEST 5: Pregled zaposlenih

    const employeeResponse = {
      id: 2,
      providerProfileId: 10,
      ime: "Marko",
      prezime: "Markovic",
      email: null,
      telefon: null,
    };

    verify = mockFetch(
      "/api/employees",
      "GET",
      [employeeResponse]
    );

    const employees = await getMyEmployees();

    verify();

    assert.equal(employees.length, 1);
    assert.equal(employees[0].email, "");
    assert.equal(employees[0].telefon, "");

    console.log("TEST 5: Pregled zaposlenih - USPEŠNO");

    // TEST 6: Dodavanje zaposlenog

    const employeeData = {
      ime: "Marko",
      prezime: "Markovic",
      email: null,
      telefon: null,
    };

    verify = mockFetch(
      "/api/employees",
      "POST",
      employeeResponse,
      201,
      employeeData
    );

    const employee = await createEmployee(employeeData);

    verify();
    assert.equal(employee.id, 2);

    console.log("TEST 6: Dodavanje zaposlenog - USPEŠNO");

    // TEST 7: Izmena zaposlenog

    verify = mockFetch(
      "/api/employees/2",
      "PATCH",
      {
        ...employeeResponse,
        ime: "Petar",
      },
      200,
      { ime: "Petar" }
    );

    const updatedEmployee = await updateEmployee(
      2,
      { ime: "Petar" }
    );

    verify();
    assert.equal(updatedEmployee.ime, "Petar");

    console.log("TEST 7: Izmena zaposlenog - USPEŠNO");

    // TEST 8: Brisanje zaposlenog

    verify = mockFetch(
      "/api/employees/2",
      "DELETE",
      { message: "Zaposleni je obrisan." }
    );

    await deleteEmployee(2);
    verify();

    console.log("TEST 8: Brisanje zaposlenog - USPEŠNO");

    // TEST 9: Pregled termina i format datuma

    const availabilityResponse = {
      id: 3,
      providerProfileId: 10,
      zaposleniId: null,
      pocetak: "2099-04-15 10:00:00",
      kraj: "2099-04-15 11:00:00",
      jeDostupno: true,
    };

    verify = mockFetch(
      "/api/availability/mine",
      "GET",
      [availabilityResponse]
    );

    const availability = await getMyAvailability();

    verify();

    assert.equal(availability.length, 1);

    assert.equal(
      availability[0].pocetak,
      "2099-04-15T10:00"
    );

    assert.equal(
      availability[0].kraj,
      "2099-04-15T11:00"
    );

    assert.equal(availability[0].jeDostupno, true);

    console.log("TEST 9: Pregled termina - USPEŠNO");

    // TEST 10: Dodavanje termina

    const availabilityData = {
      zaposleniId: null,
      pocetak: "2099-04-15T10:00",
      kraj: "2099-04-15T11:00",
    };

    verify = mockFetch(
      "/api/availability",
      "POST",
      availabilityResponse,
      201,
      availabilityData
    );

    const slot = await createAvailability(
      availabilityData
    );

    verify();
    assert.equal(slot.id, 3);

    console.log("TEST 10: Dodavanje termina - USPEŠNO");

    // TEST 11: Izmena termina

    verify = mockFetch(
      "/api/availability/3",
      "PATCH",
      {
        ...availabilityResponse,
        kraj: "2099-04-15 12:00:00",
      },
      200,
      { kraj: "2099-04-15T12:00" }
    );

    const updatedSlot = await updateAvailability(
      3,
      { kraj: "2099-04-15T12:00" }
    );

    verify();

    assert.equal(
      updatedSlot.kraj,
      "2099-04-15T12:00"
    );

    console.log("TEST 11: Izmena termina - USPEŠNO");

    // TEST 12: Brisanje termina

    verify = mockFetch(
      "/api/availability/3",
      "DELETE",
      { message: "Termin je obrisan." }
    );

    await deleteAvailability(3);
    verify();

    console.log("TEST 12: Brisanje termina - USPEŠNO");

    // TEST 13: Obrada greške 401

    verify = mockFetch(
      "/api/services/mine",
      "GET",
      {},
      401
    );

    await assert.rejects(
      () => getMyServices(),
      (error: unknown) =>
        error instanceof ApiError &&
        error.status === 401 &&
        error.message === "Potrebno je da se prijavite."
    );

    verify();

    console.log("TEST 13: Obrada greške 401 - USPEŠNO");

    // TEST 14: Obrada greške 403

    verify = mockFetch(
      "/api/employees",
      "GET",
      {},
      403
    );

    await assert.rejects(
      () => getMyEmployees(),
      (error: unknown) =>
        error instanceof ApiError &&
        error.status === 403
    );

    verify();

    console.log("TEST 14: Obrada greške 403 - USPEŠNO");

    // TEST 15: Obrada konflikta 409

    verify = mockFetch(
      "/api/availability",
      "POST",
      { error: "Termin se preklapa." },
      409,
      availabilityData
    );

    await assert.rejects(
      () => createAvailability(availabilityData),
      (error: unknown) =>
        error instanceof ApiError &&
        error.status === 409 &&
        error.message === "Termin se preklapa."
    );

    verify();

    console.log("TEST 15: Obrada greške 409 - USPEŠNO");

    // TEST 16: Server nije dostupan

    globalThis.fetch = async () => {
      throw new TypeError("Network error");
    };

    await assert.rejects(
      () => apiRequest("/api/test"),
      (error: unknown) =>
        error instanceof ApiError &&
        error.status === 0
    );

    console.log("TEST 16: Greška konekcije - USPEŠNO");

    // TEST 17: Neispravan odgovor servera

    globalThis.fetch = async () =>
      new Response("Nije JSON", {
        status: 200,
      });

    await assert.rejects(
      () => apiRequest("/api/test"),
      (error: unknown) =>
        error instanceof ApiError &&
        error.message ===
          "Server je vratio neispravan odgovor."
    );

    console.log("TEST 17: Neispravan odgovor - USPEŠNO");

    console.log(
      "\nSVI TESTOVI API KLIJENATA SU USPEŠNI!"
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
}

main().catch((error) => {
  console.error("TEST NIJE USPEO:", error);
  process.exitCode = 1;
});