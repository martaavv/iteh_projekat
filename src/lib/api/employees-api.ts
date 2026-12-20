import {
  apiError,
  apiSuccess,
  parseId,
  readJson,
  handleApiError,
} from "@/lib/api/provider-api";

import {
  employeeSchema,
  updateEmployeeSchema,
} from "@/lib/validations/employee";

import {
  createEmployee,
  getMyEmployees,
  updateEmployee,
  deleteEmployee,
} from "@/lib/validations/employee.repository";

// Provera uloge korisnika
function isCompany(role: string) {
  return role === "USLUZNO PREDUZECE";
}

// Dodavanje novog zaposlenog
export async function handleCreateEmployee(
  request: Request,
  providerProfileId: number,
  role: string
) {
  try {
    if (!isCompany(role)) {
      return apiError(
        "Samo uslužno preduzeće može da dodaje zaposlene.",
        403
      );
    }

    const body = await readJson(request);

    if (!body.success) {
      return body.response;
    }

    const result = employeeSchema.safeParse(
      body.data
    );

    if (!result.success) {
      return apiError(
        "Podaci o zaposlenom nisu ispravni.",
        400
      );
    }

    const employee = await createEmployee(
      providerProfileId,
      result.data
    );

    return apiSuccess(employee, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

// Pregled zaposlenih u sopstvenom preduzeću
export async function handleGetMyEmployees(
  providerProfileId: number,
  role: string
) {
  try {
    if (!isCompany(role)) {
      return apiError(
        "Samo uslužno preduzeće može da pregleda zaposlene.",
        403
      );
    }

    const employees = await getMyEmployees(
      providerProfileId
    );

    return apiSuccess(employees);
  } catch (error) {
    return handleApiError(error);
  }
}


export async function handleUpdateEmployee(
  request: Request,
  rawId: string,
  providerProfileId: number,
  role: string
) {
  try {
    if (!isCompany(role)) {
      return apiError(
        "Samo uslužno preduzeće može da menja podatke zaposlenih.",
        403
      );
    }

    const id = parseId(rawId);

    if (id === null) {
      return apiError(
        "ID zaposlenog nije ispravan.",
        400
      );
    }

    const body = await readJson(request);

    if (!body.success) {
      return body.response;
    }

    const result = updateEmployeeSchema.safeParse(
      body.data
    );

    if (!result.success) {
      return apiError(
        "Podaci za izmenu zaposlenog nisu ispravni.",
        400
      );
    }

    const updated = await updateEmployee(
  id,
  providerProfileId,
  result.data
);

if (updated.status === "not_found") {
  return apiError(
    "Zaposleni nije pronađen.",
    404
  );
}

if (updated.status === "has_active_bookings") {
  return apiError(
    "Zaposleni ima aktivne rezervacije i ne može se deaktivirati.",
    409
  );
}

return apiSuccess(updated.employee);
  } catch (error) {
    return handleApiError(error);
  }
}


export async function handleDeleteEmployee(
  rawId: string,
  providerProfileId: number,
  role: string
) {
  try {
    if (!isCompany(role)) {
      return apiError(
        "Samo uslužno preduzeće može da briše zaposlene.",
        403
      );
    }

    const id = parseId(rawId);

    if (id === null) {
      return apiError(
        "ID zaposlenog nije ispravan.",
        400
      );
    }

    const result = await deleteEmployee(
      id,
      providerProfileId
    );

    if (result.status === "not_found") {
      return apiError(
        "Zaposleni nije pronađen.",
        404
      );
    }

    if (result.status === "has_availability") {
      return apiError(
        "Zaposleni se ne može obrisati jer ima povezane termine.",
        409
      );
    }

    return apiSuccess({
      message: "Zaposleni je uspešno obrisan.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}