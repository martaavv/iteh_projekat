"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import ServiceForm, {
  type ServiceInput,
} from "@/components/services/ServiceForm";

import { createService } from "@/lib/validations/services/service-data";

export default function NewServicePage() {
  const router = useRouter();

  async function handleSubmit(data: ServiceInput) {
  await createService(data);
  router.push("/dashboard/services");
}

  return (
    <main className="min-h-screen bg-[#F5F7FA] p-4 text-[#172B4D] md:p-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard/services"
          className="mb-6 inline-block font-medium text-[#138985] hover:underline"
        >
          ← Nazad na moje usluge
        </Link>

        <h1 className="mb-2 text-3xl font-bold">
          Nova usluga
        </h1>

        <p className="mb-6 text-gray-500">
          Unesite podatke o usluzi koju želite da ponudite.
        </p>

        <p className="mb-6 rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-600">
          Demo režim — podaci se čuvaju lokalno u browseru.
        </p>

        <ServiceForm
          onSubmit={handleSubmit}
          onCancel={() =>
            router.push("/dashboard/services")
          }
        />
      </div>
    </main>
  );
}