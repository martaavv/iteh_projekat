"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import ServiceCard from "@/components/services/ServiceCard";

import ServiceForm, {
  type ServiceInput,
} from "@/components/services/ServiceForm";

import {
  getServices,
  updateService,
  deleteService,
  type Service,
} from "@/lib/validations/services/service-data";

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);

  const [editingService, setEditingService] =
    useState<Service | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const actionInProgress = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const data = await getServices();

        if (!cancelled) {
          setServices(data);
        }
      } catch {
        if (!cancelled) {
          setLoadFailed(true);
          setError("Nije moguće učitati usluge.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  async function refreshServices() {
    try {
      const data = await getServices();
      setServices(data);
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
      setError(
        "Nije moguće osvežiti listu usluga. Ponovo učitajte stranicu."
      );
    }
  }

  async function handleEdit(data: ServiceInput) {
    if (!editingService || actionInProgress.current) {
      return;
    }

    actionInProgress.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await updateService(editingService.id, data);

      setEditingService(null);
      setMessage("Usluga je uspešno izmenjena.");

      await refreshServices();
    } finally {
      actionInProgress.current = false;
      setBusy(false);
    }
  }

  async function handleDelete(service: Service) {
    if (actionInProgress.current) return;

    const confirmed = window.confirm(
      `Da li ste sigurni da želite da obrišete uslugu "${service.name}"?`
    );

    if (!confirmed) return;

    actionInProgress.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await deleteService(service.id);

      if (editingService?.id === service.id) {
        setEditingService(null);
      }

      setMessage("Usluga je uspešno obrisana.");

      await refreshServices();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Brisanje usluge nije uspelo."
      );
    } finally {
      actionInProgress.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F7FA] p-4 text-[#172B4D] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Moje usluge
            </h1>

            <p className="mt-2 text-gray-500">
              Upravljajte ponudom svojih usluga.
            </p>
          </div>

          <Link
            href="/dashboard/services/new"
            className="rounded-lg bg-[#16A6A1] px-6 py-3 font-semibold text-white hover:bg-[#138985]"
          >
            + Nova usluga
          </Link>
        </div>

        <p className="mb-6 rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-600">
          Demo režim — podaci se čuvaju lokalno u browseru.
        </p>

        {message && (
          <div
            role="status"
            className="mb-6 rounded-lg bg-green-50 p-4 text-green-700"
          >
            {message}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg bg-red-50 p-4 text-red-700"
          >
            {error}
          </div>
        )}

        {editingService && (
          <ServiceForm
            key={editingService.id}
            initialData={editingService}
            onSubmit={handleEdit}
            onCancel={() => setEditingService(null)}
          />
        )}

        <h2 className="mb-4 text-2xl font-bold">
          Lista usluga ({services.length})
        </h2>

        {busy && (
          <p
            role="status"
            className="mb-4 text-sm text-gray-500"
          >
            Obrada zahteva...
          </p>
        )}

        {loading ? (
          <p role="status" className="text-gray-500">
            Učitavanje usluga...
          </p>
        ) : loadFailed ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-semibold">
              Usluge nisu učitane
            </h3>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#16A6A1] px-6 py-3 font-semibold text-white"
            >
              Pokušaj ponovo
            </button>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-semibold">
              Nemate dodatih usluga
            </h3>

            <p className="mt-2 text-gray-500">
              Dodajte prvu uslugu u svoju ponudu.
            </p>

            <Link
              href="/dashboard/services/new"
              className="mt-5 inline-block rounded-lg bg-[#16A6A1] px-6 py-3 font-semibold text-white"
            >
              Dodaj uslugu
            </Link>
          </div>
        ) : (
          <fieldset
            disabled={busy}
            className={busy ? "opacity-70" : ""}
          >
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <ServiceCard
                  key={service.id}
                  name={service.name}
                  opis={service.opis}
                  cena={service.cena}
                  durationMinutes={service.durationMinutes}
                  kategorija={service.kategorija}
                  onEdit={() => {
                    setMessage("");
                    setError("");
                    setEditingService(service);

                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  onDelete={() => {
                    void handleDelete(service);
                  }}
                />
              ))}
            </div>
          </fieldset>
        )}
      </div>
    </main>
  );
}