"use client";

import { useState, type FormEvent } from "react";

import {
  employeeSchema,
  type EmployeeData,
} from "@/lib/validations/employee";

type EmployeeFormProps = {
  initialData?: EmployeeData;
  onSubmit: (employee: EmployeeData) => void | Promise<void>;
  onCancel?: () => void;
};

export default function EmployeeForm({
  initialData,
  onSubmit,
  onCancel,
}: EmployeeFormProps) {
  const [ime, setIme] = useState(
    initialData?.ime ?? ""
  );

  const [prezime, setPrezime] = useState(
    initialData?.prezime ?? ""
  );

  const [email, setEmail] = useState(
    initialData?.email ?? ""
  );

  const [telefon, setTelefon] = useState(
    initialData?.telefon ?? ""
  );

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isEditing = initialData !== undefined;

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError("");

    const result = employeeSchema.safeParse({
      ime,
      prezime,
      email: email.trim() || null,
      telefon: telefon.trim() || null,
    });

    if (!result.success) {
      setError("Proverite unete podatke o zaposlenom.");
      return;
    }

    try {
      setLoading(true);

      await onSubmit(result.data);

      if (!isEditing) {
        setIme("");
        setPrezime("");
        setEmail("");
        setTelefon("");
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Došlo je do greške prilikom čuvanja zaposlenog."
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
          ? "Izmeni zaposlenog"
          : "Dodaj zaposlenog"}
      </h2>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-red-700"
        >
          {error}
        </div>
      )}

      <fieldset
        disabled={loading}
        className="space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="employee-name"
              className="mb-2 block font-medium"
            >
              Ime
            </label>

            <input
              id="employee-name"
              value={ime}
              onChange={(e) => setIme(e.target.value)}
              className={inputStyle}
              maxLength={100}
              required
            />
          </div>

          <div>
            <label
              htmlFor="employee-lastname"
              className="mb-2 block font-medium"
            >
              Prezime
            </label>

            <input
              id="employee-lastname"
              value={prezime}
              onChange={(e) => setPrezime(e.target.value)}
              className={inputStyle}
              maxLength={100}
              required
            />
          </div>

          <div>
            <label
              htmlFor="employee-email"
              className="mb-2 block font-medium"
            >
              Email
            </label>

            <input
              id="employee-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputStyle}
              maxLength={150}
            />
          </div>

          <div>
            <label
              htmlFor="employee-phone"
              className="mb-2 block font-medium"
            >
              Telefon
            </label>

            <input
              id="employee-phone"
              type="tel"
              value={telefon}
              onChange={(e) => setTelefon(e.target.value)}
              className={inputStyle}
              maxLength={30}
            />
          </div>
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
                : "Dodaj zaposlenog"}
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