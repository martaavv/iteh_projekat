import type { ServiceData } from "@/lib/validations/service";

import {
  loadServices,
  addService,
  editService,
  removeService,
  type Service,
} from "./service-storage";

export type { Service };

export async function getServices(): Promise<Service[]> {
  return loadServices();
}

export async function createService(
  data: ServiceData
): Promise<void> {
  addService(data);
}

export async function updateService(
  id: number,
  data: ServiceData
): Promise<void> {
  editService(id, data);
}

export async function deleteService(
  id: number
): Promise<void> {
  removeService(id);
}