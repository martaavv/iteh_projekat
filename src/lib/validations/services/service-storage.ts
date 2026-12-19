import type { ServiceData } from "@/lib/validations/service";

export type Service = ServiceData & {
  id: number;
};

const STORAGE_KEY = "servisplus-demo-services";

const initialServices: Service[] = [
  {
    id: 1,
    name: "Čišćenje stana",
    opis: "Profesionalno čišćenje stanova i kuća.",
    cena: 3000,
    durationMinutes: 120,
    kategorija: "Čišćenje",
  },
  {
    id: 2,
    name: "Krečenje stana",
    opis: "Krečenje zidova i plafona.",
    cena: 5000,
    durationMinutes: 180,
    kategorija: "Građevinski radovi",
  },
];

export function loadServices(): Service[] {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return initialServices;
  }

  try {
    const parsed = JSON.parse(saved);

    return Array.isArray(parsed)
      ? parsed
      : initialServices;
  } catch {
    return initialServices;
  }
}

export function saveServices(services: Service[]) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(services)
  );
}

export function addService(data: ServiceData) {
  const services = loadServices();

  const service: Service = {
    ...data,
    id: Math.max(0, ...services.map((s) => s.id)) + 1,
  };

  saveServices([...services, service]);

  return service;
}

export function editService(
  id: number,
  data: ServiceData
) {
  const services = loadServices();

  saveServices(
    services.map((service) =>
      service.id === id
        ? { ...service, ...data }
        : service
    )
  );
}

export function removeService(id: number) {
  const services = loadServices();

  saveServices(
    services.filter((service) => service.id !== id)
  );
}