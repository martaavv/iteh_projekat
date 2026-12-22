import type { ServiceData } from "@/lib/validations/service";

import {
  getMyServices,
  createService as apiCreateService,
  updateService as apiUpdateService,
  deleteService as apiDeleteService,
  type Service,
} from "@/lib/api/services-client";

export type { Service };

export async function getServices(): Promise<Service[]> {
  return getMyServices();
}

export async function createService(
  data: ServiceData
): Promise<void> {
  await apiCreateService(data);
}

export async function updateService(
  id: number,
  data: ServiceData
): Promise<void> {
  await apiUpdateService(id, data);
}

export async function deleteService(
  id: number
): Promise<void> {
  await apiDeleteService(id);
}