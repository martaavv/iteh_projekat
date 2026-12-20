import {
  apiError,
  apiSuccess,
  parseId,
  readJson,
  handleApiError,
} from "@/lib/api/provider-api";

import {
  availabilitySchema,
  updateAvailabilitySchema,
} from "@/lib/validations/availability";

import {
  createAvailability,
  getMyAvailability,
  updateAvailability,
  deleteAvailability,
} from "@/lib/validations/availability.repository";

// Obrada grešaka pri upravljanju terminima
function availabilityError(status: string) {
  switch (status) {
    case "not_found":
      return apiError(
        "Termin nije pronađen.",
        404
      );

    case "provider_not_found":
      return apiError(
        "Profil pružaoca usluge nije pronađen.",
        404
      );

    case "employee_not_found":
      return apiError(
        "Zaposleni nije pronađen.",
        404
      );
case "employee_inactive":
  return apiError(
    "Neaktivnom zaposlenom nije moguće dodeliti termin.",
    409
  );
    case "employee_not_allowed":
      return apiError(
        "Samostalac ne može da dodeljuje zaposlene terminima.",
        403
      );

    case "invalid_time":
      return apiError(
        "Kraj termina mora biti posle početka.",
        400
      );

    case "overlap":
      return apiError(
        "Termin se preklapa sa postojećim terminom.",
        409
      );

    case "has_bookings":
      return apiError(
        "Termin ima povezane rezervacije i ne može se menjati ili brisati.",
        409
      );

    default:
      return apiError(
        "Došlo je do neočekivane greške.",
        500
      );
  }
}

// Status dostupnosti ne menja se ručno
function containsAvailabilityStatus(data: unknown) {
  return (
    typeof data === "object" &&
    data !== null &&
    Object.prototype.hasOwnProperty.call(
      data,
      "jeDostupno"
    )
  );
}

// Kreiranje novog termina
export async function handleCreateAvailability(
  request: Request,
  providerProfileId: number
) {
  try {
    const body = await readJson(request);

    if (!body.success) {
      return body.response;
    }

    if (containsAvailabilityStatus(body.data)) {
      return apiError(
        "Status dostupnosti termina određuje se automatski.",
        400
      );
    }

    const result = availabilitySchema.safeParse(
      body.data
    );

    if (!result.success) {
      return apiError(
        "Podaci o terminu nisu ispravni.",
        400
      );
    }

    const created = await createAvailability(
      providerProfileId,
      result.data
    );

    if (created.status !== "created") {
      return availabilityError(created.status);
    }

    return apiSuccess(
      created.availability,
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}

// Pregled sopstvenih termina
export async function handleGetMyAvailability(
  providerProfileId: number
) {
  try {
    const availability = await getMyAvailability(
      providerProfileId
    );

    return apiSuccess(availability);
  } catch (error) {
    return handleApiError(error);
  }
}

// Izmena postojećeg termina
export async function handleUpdateAvailability(
  request: Request,
  rawId: string,
  providerProfileId: number
) {
  try {
    const id = parseId(rawId);

    if (id === null) {
      return apiError(
        "ID termina nije ispravan.",
        400
      );
    }

    const body = await readJson(request);

    if (!body.success) {
      return body.response;
    }

    if (containsAvailabilityStatus(body.data)) {
      return apiError(
        "Status dostupnosti termina određuje se automatski.",
        400
      );
    }

    const result = updateAvailabilitySchema.safeParse(
      body.data
    );

    if (!result.success) {
      return apiError(
        "Podaci za izmenu termina nisu ispravni.",
        400
      );
    }

    const updated = await updateAvailability(
      id,
      providerProfileId,
      result.data
    );

    if (updated.status !== "updated") {
      return availabilityError(updated.status);
    }

    return apiSuccess(updated.availability);
  } catch (error) {
    return handleApiError(error);
  }
}

// Brisanje termina
export async function handleDeleteAvailability(
  rawId: string,
  providerProfileId: number
) {
  try {
    const id = parseId(rawId);

    if (id === null) {
      return apiError(
        "ID termina nije ispravan.",
        400
      );
    }

    const result = await deleteAvailability(
      id,
      providerProfileId
    );

    if (result.status !== "deleted") {
      return availabilityError(result.status);
    }

    return apiSuccess({
      message: "Termin je uspešno obrisan.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}