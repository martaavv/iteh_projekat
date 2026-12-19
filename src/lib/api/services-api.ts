import {
  apiError,
  apiSuccess,
  parseId,
  readJson,
  handleApiError,
} from "@/lib/api/provider-api";

import {
  serviceSchema,
  updateServiceSchema,
} from "@/lib/validations/service";

import {
  createService,
  getMyServices,
  getServiceById,
  updateService,
  deleteService,
} from "@/lib/validations/services/service.repository";

// Dodavanje nove usluge
export async function handleCreateService(
  request: Request,
  providerProfileId: number
) {
  try {
    const body = await readJson(request);

    if (!body.success) {
      return body.response;
    }

    const result = serviceSchema.safeParse(
      body.data
    );

    if (!result.success) {
      return apiError(
        "Podaci o usluzi nisu ispravni.",
        400
      );
    }

    const service = await createService(
      providerProfileId,
      result.data
    );

    return apiSuccess(service, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

// Pregled sopstvenih usluga
export async function handleGetMyServices(
  providerProfileId: number
) {
  try {
    const services = await getMyServices(
      providerProfileId
    );

    return apiSuccess(services);
  } catch (error) {
    return handleApiError(error);
  }
}

// Pregled jedne sopstvene usluge
export async function handleGetService(
  rawId: string,
  providerProfileId: number
) {
  try {
    const id = parseId(rawId);

    if (id === null) {
      return apiError(
        "ID usluge nije ispravan.",
        400
      );
    }

    const service = await getServiceById(
      id,
      providerProfileId
    );

    if (!service) {
      return apiError(
        "Usluga nije pronađena.",
        404
      );
    }

    return apiSuccess(service);
  } catch (error) {
    return handleApiError(error);
  }
}

// Izmena postojeće usluge
export async function handleUpdateService(
  request: Request,
  rawId: string,
  providerProfileId: number
) {
  try {
    const id = parseId(rawId);

    if (id === null) {
      return apiError(
        "ID usluge nije ispravan.",
        400
      );
    }

    const body = await readJson(request);

    if (!body.success) {
      return body.response;
    }

    const result = updateServiceSchema.safeParse(
      body.data
    );

    if (!result.success) {
      return apiError(
        "Podaci za izmenu usluge nisu ispravni.",
        400
      );
    }

    const service = await updateService(
      id,
      providerProfileId,
      result.data
    );

    if (!service) {
      return apiError(
        "Usluga nije pronađena.",
        404
      );
    }

    return apiSuccess(service);
  } catch (error) {
    return handleApiError(error);
  }
}

// Brisanje usluge
export async function handleDeleteService(
  rawId: string,
  providerProfileId: number
) {
  try {
    const id = parseId(rawId);

    if (id === null) {
      return apiError(
        "ID usluge nije ispravan.",
        400
      );
    }

    const result = await deleteService(
      id,
      providerProfileId
    );

    if (result.status === "not_found") {
      return apiError(
        "Usluga nije pronađena.",
        404
      );
    }

    if (result.status === "has_bookings") {
      return apiError(
        "Usluga se ne može obrisati jer ima povezane rezervacije.",
        409
      );
    }

    return apiSuccess({
      message: "Usluga je uspešno obrisana.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}