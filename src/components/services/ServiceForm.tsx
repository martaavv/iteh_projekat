"use client";

import { useState, type FormEvent } from "react";
import {
  serviceSchema,
  type ServiceData,
} from "@/lib/validations/service";

export type ServiceInput = ServiceData;

type ServiceFormProps = {
  initialData?: ServiceInput;
  onSubmit: (service: ServiceInput) => void | Promise<void>;
  onCancel?: () => void;
};

export default function ServiceForm({
  initialData,
  onSubmit,
  onCancel,
}: ServiceFormProps) {
  const [name, setName] = useState(
    initialData?.name ?? ""
  );

  const [opis, setOpis] = useState(
    initialData?.opis ?? ""
  );

  const [cena, setCena] = useState(
    initialData ? String(initialData.cena) : ""
  );

  const [duration, setDuration] = useState(
    initialData ? String(initialData.durationMinutes) : ""
  );

  const [kategorija, setKategorija] = useState(
    initialData?.kategorija ?? ""
  );

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isEditing = initialData !== undefined;

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError("");

    if (!cena.trim() || !duration.trim()) {
      setError("Unesite cenu i trajanje usluge.");
      return;
    }

    const result = serviceSchema.safeParse({
      name,
      opis,
      cena: Number(cena),
      durationMinutes: Number(duration),
      kategorija,
    });

    if (!result.success) {
      setError(
        "Proverite naziv, opis, cenu, trajanje i kategoriju usluge."
      );
      return;
    }

    try {
      setLoading(true);

      await onSubmit(result.data);

      if (!isEditing) {
        setName("");
        setOpis("");
        setCena("");
        setDuration("");
        setKategorija("");
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Došlo je do greške prilikom čuvanja usluge."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputStyle =
    "w-full rounded-lg border border-gray-300 p-3 text-gray-900 focus:border-[#16A6A1] focus:outline-none";

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 space-y-4 rounded-xl bg-white p-6 text-[#172B4D] shadow-md"
    >
      <h2 className="text-2xl font-bold">
        {isEditing
          ? "Izmeni uslugu"
          : "Dodaj novu uslugu"}
      </h2>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <fieldset
        disabled={loading}
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="service-name"
            className="mb-2 block font-medium"
          >
            Naziv usluge
          </label>

          <input
            id="service-name"
            className={inputStyle}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={150}
            required
          />
        </div>

        <div>
          <label
            htmlFor="service-description"
            className="mb-2 block font-medium"
          >
            Opis usluge
          </label>

          <textarea
            id="service-description"
            className={inputStyle}
            value={opis}
            onChange={(e) => setOpis(e.target.value)}
            maxLength={2000}
            rows={4}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="service-price"
              className="mb-2 block font-medium"
            >
              Cena (RSD)
            </label>

            <input
              id="service-price"
              type="number"
              min="0"
              max="99999999.99"
              step="0.01"
              className={inputStyle}
              value={cena}
              onChange={(e) => setCena(e.target.value)}
              required
            />
          </div>

          <div>
            <label
              htmlFor="service-duration"
              className="mb-2 block font-medium"
            >
              Trajanje (minuti)
            </label>

            <input
              id="service-duration"
              type="number"
              min="1"
              max="2147483647"
              step="1"
              className={inputStyle}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="service-category"
            className="mb-2 block font-medium"
          >
            Kategorija
          </label>

          <input
            id="service-category"
            className={inputStyle}
            value={kategorija}
            onChange={(e) => setKategorija(e.target.value)}
            maxLength={100}
            required
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="rounded-lg bg-[#16A6A1] px-6 py-3 font-semibold text-white hover:bg-[#138985] disabled:opacity-50"
          >
            {loading
              ? "Čuvanje..."
              : isEditing
                ? "Sačuvaj izmene"
                : "Dodaj uslugu"}
          </button>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-600 hover:bg-gray-100"
            >
              Otkaži
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}