"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import AvailabilityCalendar from
  "@/components/availability/AvailabilityCalendar";

import {
  availabilitySchema,
} from "@/lib/validations/availability";

import {
  loadAvailability,
  addAvailability,
  editAvailability,
  removeAvailability,
  type Availability,
} from "@/lib/validations/availability/availability-storage";

import {
  loadEmployees,
  type Employee,
} from "@/lib/validations/employees/employee-storage";

function localDate(date: Date) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("sr-RS", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AvailabilityPage() {
  const [availability, setAvailability] =
    useState<Availability[]>([]);

  const [employees, setEmployees] =
    useState<Employee[]>([]);

  const [selectedDate, setSelectedDate] =
    useState("");

  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [pocetak, setPocetak] = useState("");
  const [kraj, setKraj] = useState("");

  const [zaposleniId, setZaposleniId] =
    useState("");

 


  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setSelectedDate(localDate(new Date()));

    try {
      setAvailability(loadAvailability());
      setEmployees(loadEmployees());
    } catch {
      setError("Nije moguće učitati podatke.");
    } finally {
      setLoaded(true);
    }
  }, []);

  function openNewForm() {
    setEditingId(null);

    setPocetak(`${selectedDate}T09:00`);
    setKraj(`${selectedDate}T10:00`);

    setZaposleniId("");
    

    setError("");
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(item: Availability) {
    setEditingId(item.id);
    setPocetak(item.pocetak);
    setKraj(item.kraj);

    setZaposleniId(
      item.zaposleniId === null
        ? ""
        : String(item.zaposleniId)
    );

    

    setError("");
    setMessage("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setError("");
  }

  function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");
    setMessage("");

   const result = availabilitySchema.safeParse({
  pocetak,
  kraj,
  zaposleniId: zaposleniId
    ? Number(zaposleniId)
    : null,
});

    if (!result.success) {
      setError(
        "Kraj termina mora biti posle početka. Proverite unete podatke."
      );
      return;
    }

    try {
      if (editingId !== null) {
        editAvailability(
          editingId,
          result.data
        );

        setMessage(
          "Termin je uspešno izmenjen."
        );
      } else {
        addAvailability(result.data);

        setMessage(
          "Termin je uspešno dodat."
        );
      }

      setAvailability(loadAvailability());

      setSelectedDate(
        result.data.pocetak.slice(0, 10)
      );

      closeForm();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Čuvanje termina nije uspelo."
      );
    }
  }

  function handleDelete(item: Availability) {
    const confirmed = window.confirm(
      "Da li ste sigurni da želite da obrišete ovaj termin?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      removeAvailability(item.id);
      setAvailability(loadAvailability());

      if (editingId === item.id) {
        closeForm();
      }

      setMessage("Termin je uspešno obrisan.");
    } catch {
      setError("Brisanje termina nije uspelo.");
    }
  }

  function employeeName(id: number | null) {
    if (id === null) {
      return "Bez dodeljenog zaposlenog";
    }

    const employee = employees.find(
      (item) => item.id === id
    );

    return employee
      ? `${employee.ime} ${employee.prezime}`
      : "Zaposleni nije pronađen";
  }

  const dayStart = `${selectedDate}T00:00`;

  const nextDay = selectedDate
    ? new Date(`${selectedDate}T12:00:00`)
    : new Date();

  nextDay.setDate(nextDay.getDate() + 1);

  const dayEnd = `${localDate(nextDay)}T00:00`;

  const selectedAvailability = availability
    .filter(
      (item) =>
        item.pocetak < dayEnd &&
        item.kraj > dayStart
    )
    .sort((a, b) =>
      a.pocetak.localeCompare(b.pocetak)
    );

  const inputStyle =
    "w-full rounded-lg border border-gray-300 p-3 text-gray-900 focus:border-[#16A6A1] focus:outline-none";

  return (
    <main className="min-h-screen bg-[#F5F7FA] p-4 text-[#172B4D] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Dostupnost
            </h1>

            <p className="mt-2 text-gray-500">
              Upravljajte svojim dostupnim terminima.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewForm}
            disabled={!loaded || !selectedDate}
            className="rounded-lg bg-[#16A6A1] px-6 py-3 font-semibold text-white hover:bg-[#138985] disabled:opacity-50"
          >
            + Novi termin
          </button>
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

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-8 space-y-4 rounded-xl bg-white p-6 shadow-md"
          >
            <h2 className="text-2xl font-bold">
              {editingId !== null
                ? "Izmeni termin"
                : "Dodaj novi termin"}
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="availability-start"
                  className="mb-2 block font-medium"
                >
                  Početak termina
                </label>

                <input
                  id="availability-start"
                  type="datetime-local"
                  step="60"
                  value={pocetak}
                  onChange={(e) =>
                    setPocetak(e.target.value)
                  }
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="availability-end"
                  className="mb-2 block font-medium"
                >
                  Kraj termina
                </label>

                <input
                  id="availability-end"
                  type="datetime-local"
                  step="60"
                  value={kraj}
                  onChange={(e) =>
                    setKraj(e.target.value)
                  }
                  className={inputStyle}
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="availability-employee"
                className="mb-2 block font-medium"
              >
                Zaposleni
              </label>

              <select
                id="availability-employee"
                value={zaposleniId}
                onChange={(e) =>
                  setZaposleniId(e.target.value)
                }
                className={inputStyle}
              >
                <option value="">
                  Bez dodeljenog zaposlenog
                </option>

                {employees.map((employee) => (
                  <option
                    key={employee.id}
                    value={employee.id}
                  >
                    {employee.ime} {employee.prezime}
                  </option>
                ))}
              </select>
            </div>

            

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-lg bg-[#16A6A1] px-6 py-3 font-semibold text-white hover:bg-[#138985]"
              >
                {editingId !== null
                  ? "Sačuvaj izmene"
                  : "Dodaj termin"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-600 hover:bg-gray-100"
              >
                Otkaži
              </button>
            </div>
          </form>
        )}

        {!loaded || !selectedDate ? (
          <p className="text-gray-500">
            Učitavanje kalendara...
          </p>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <AvailabilityCalendar
              key={selectedDate.slice(0, 7)}
              availability={availability}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />

            <section>
              <h2 className="mb-4 text-xl font-bold">
                Termini za{" "}
                {new Date(
                  `${selectedDate}T12:00:00`
                ).toLocaleDateString("sr-RS")}
              </h2>

              {selectedAvailability.length === 0 ? (
                <div className="rounded-xl bg-white p-8 text-center shadow-sm">
                  <h3 className="font-semibold">
                    Nema termina za izabrani datum
                  </h3>

                  <button
                    type="button"
                    onClick={openNewForm}
                    className="mt-4 rounded-lg bg-[#16A6A1] px-5 py-2 font-semibold text-white"
                  >
                    Dodaj termin
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedAvailability.map(
                    (item) => (
                      <div
                        key={item.id}
                        className={`rounded-xl border-l-4 bg-white p-5 shadow-sm ${
                          item.jeDostupno
                            ? "border-[#16A6A1]"
                            : "border-red-500"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-bold">
                            Termin #{item.id}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-sm font-medium ${
                              item.jeDostupno
                                ? "bg-teal-50 text-[#138985]"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {item.jeDostupno
                              ? "Slobodan"
                              : "Nedostupan"}
                          </span>
                        </div>

                        <p className="mt-3 text-sm text-gray-600">
                          Početak:{" "}
                          {formatDateTime(item.pocetak)}
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                          Kraj:{" "}
                          {formatDateTime(item.kraj)}
                        </p>

                        <p className="mt-3 font-medium">
                          {employeeName(item.zaposleniId)}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openEditForm(item)
                            }
                            className="rounded-lg border border-[#16A6A1] px-4 py-2 font-medium text-[#138985] hover:bg-teal-50"
                          >
                            Izmeni
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(item)
                            }
                            className="rounded-lg border border-red-200 px-4 py-2 font-medium text-red-600 hover:bg-red-50"
                          >
                            Obriši
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}