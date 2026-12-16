
import Link from "next/link";
import { services } from "@/data/services";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-[#F5F7FA] px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-[#172B4D]">
            Pronađi uslugu za sebe
          </h1>

          <p className="mt-2 text-gray-600">
            Istraži ponudu usluga i pronađi pravog stručnjaka.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services
            .filter((service) => service.isActive)
            .map((service) => (
              <Card key={service.id} className="flex flex-col">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <Badge variant="info">
                    {service.category}
                  </Badge>

                  <span className="text-sm text-gray-600">
                    ★ {service.rating} ({service.reviewCount})
                  </span>
                </div>

                <h2 className="text-xl font-semibold text-[#172B4D]">
                  {service.name}
                </h2>

                <p className="mt-2 min-h-12 text-sm text-gray-600">
                  {service.description}
                </p>

                <div className="mt-5 space-y-2 text-sm text-gray-600">
                  <p>Provajder: {service.providerName}</p>
                  <p>Lokacija: {service.city}</p>
                  <p>Trajanje: {service.durationMinutes} min</p>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-lg font-bold text-[#172B4D]">
                    {service.price.toLocaleString("sr-RS")} RSD
                  </span>

                  <Link
                    href={`/services/${service.id}`}
                    className="rounded-lg bg-[#16A6A1] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#138C88]"
                  >
                    Detalji
                  </Link>
                </div>
              </Card>
            ))}
        </div>
      </div>
    </main>
  );
}
