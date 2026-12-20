import { apiRequest } from "@/lib/api/api-client";

import type {
  ServiceData,
  UpdateServiceData,
} from "@/lib/validations/service";


type ServiceResponse = {
  id: number;
  providerProfileId: number;
  name: string;
  opis: string | null;
  cena: string;
  durationMinutes: number;
  kategorija: string | null;
  jeAktivan: boolean | null;
};


export type Service = ServiceData & {
  id: number;
  providerProfileId: number;
  jeAktivan: boolean | null;
};


function normalizeService(
  service: ServiceResponse
): Service {
  return {
    id: service.id,
    providerProfileId: service.providerProfileId,
    name: service.name,
    opis: service.opis ?? "",
    cena: Number(service.cena),
    durationMinutes: service.durationMinutes,
    kategorija: service.kategorija ?? "",
    jeAktivan: service.jeAktivan,
  };
}


export async function getMyServices(): Promise<Service[]> {
  const services = await apiRequest<ServiceResponse[]>(
    "/api/services/mine"
  );

  return services.map(normalizeService);
}


export async function createService(
  data: ServiceData
): Promise<Service> {
  const service = await apiRequest<ServiceResponse>(
    "/api/services",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  return normalizeService(service);
}


export async function updateService(
  id: number,
  data: UpdateServiceData
): Promise<Service> {
  const service = await apiRequest<ServiceResponse>(
    `/api/services/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );

  return normalizeService(service);
}


export async function deleteService(
  id: number
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/api/services/${id}`,
    {
      method: "DELETE",
    }
  );
}