"use client";

import { useState } from "react";
import ServiceCard from "@/components/services/ServiceCard";
import ServiceForm, {
  type ServiceInput,
} from "@/components/services/ServiceForm";

type Service = ServiceInput & {
  id: number;
};

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([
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
  ]);

  function addService(service: ServiceInput) {
    setServices((previous) => [
      ...previous,
      {
        ...service,
        id: Math.max(0, ...previous.map((s) => s.id)) + 1,
      },
    ]);
  }

  return (
    <main className="min-h-screen bg-[#F5F7FA] p-8">
      <h1 className="mb-6 text-3xl font-bold text-[#172B4D]">
        Moje usluge
      </h1>

      <ServiceForm onAdd={addService} />

      <h2 className="mb-4 text-2xl font-bold text-[#172B4D]">
        Lista usluga
      </h2>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <ServiceCard
            key={service.id}
            name={service.name}
            opis={service.opis}
            cena={service.cena}
            durationMinutes={service.durationMinutes}
            kategorija={service.kategorija}
          />
        ))}
      </div>
    </main>
  );
}