"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import AvailabilityCalendar from
  "@/components/availability/AvailabilityCalendar";

import {
  availabilitySchema,
  getAvailabilityMinute,
  toAvailabilityMinute,
  isFutureAvailabilityStart,
  addAvailabilityMinutes,
} from "@/lib/validations/availability";

import {
  getMyAvailability,
  createAvailability,
  updateAvailability,
  deleteAvailability,
  type Availability,
} from "@/lib/api/availability-client";

import {
  getMyEmployees,
  type Employee,
} from "@/lib/api/employees-client";

import { ApiError } from "@/lib/api/api-client";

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

  const [isCompany, setIsCompany] = useState(false);

  const [selectedDate, setSelectedDate] =
    useState("");

  const [currentMinute, setCurrentMinute] = useState("");

  const [loaded, setLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [pocetak, setPocetak] = useState("");
  const [kraj, setKraj] = useState("");

  const [zaposleniId, setZaposleniId] =
    useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const actionInProgress = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const now = getAvailabilityMinute();
    setSelectedDate(now.slice(0, 10));
    setCurrentMinute(now);

    const clock = window.setInterval(() => {
      setCurrentMinute(getAvailabilityMinute());
    }, 1000);

    async function load() {
      try {
        const slots = await getMyAvailability();

        let employeeList: Employee[] = [];
        let company = false;

        try {
          employeeList = await getMyEmployees();
          company = true;
        } catch (error) {
          if (
            !(error instanceof ApiError) ||
            error.status !== 403
          ) {
            throw error;
          }
        }

        if (!cancelled) {
          setAvailability(slots);
          setEmployees(employeeList);
          setIsCompany(company);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadFailed(true);

          setError(
            error instanceof Error
              ? error.message
              : "Nije moguće učitati podatke."
          );
        }
      } finally {
        if (!cancelled) {
          setLoaded(true);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
      window.clearInterval(clock);
    };
  }, []);

  function openNewForm() {
    const now = getAvailabilityMinute();
    setCurrentMinute(now);

    if (!selectedDate || selectedDate < now.slice(0, 10)) {
      setError("Nije moguće dodati termin za datum u prošlosti.");
      return;
    }

    const earliestStart = addAvailabilityMinutes(now, 1);
    const preferredStart = `${selectedDate}T09:00`;
    const suggestedStart = addAvailabilityMinutes(now, 15);
    const earliestSuggestedStart =
      suggestedStart.slice(0, 10) === selectedDate
        ? suggestedStart
        : earliestStart;
    const start = preferredStart > earliestSuggestedStart
      ? preferredStart
      : earliestSuggestedStart;

    setEditingId(null);
    setSelectedDate(start.slice(0, 10));
    setPocetak(start);
    setKraj(addAvailabilityMinutes(start, 60));
    setZaposleniId("");
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(item: Availability) {
    if (!isFutureAvailabilityStart(item.pocetak)) {
      setError("Nije moguće izmeniti termin koji je već počeo ili prošao.");
      return;
    }

    setCurrentMinute(getAvailabilityMinute());
    setEditingId(item.id);
    setPocetak(toAvailabilityMinute(item.pocetak));
    setKraj(toAvailabilityMinute(item.kraj));

    setZaposleniId(
      item.zaposleniId === null
        ? ""
        : String(item.zaposleniId)
    );

    setError("");
    setMessage("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setError("");
  }

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (actionInProgress.current) return;

    setError("");
    setMessage("");

    const result = availabilitySchema.safeParse({
      pocetak,
      kraj,
      zaposleniId:
        isCompany && zaposleniId
          ? Number(zaposleniId)
          : null,
    });

    if (!result.success) {
      setError(
        "Kraj termina mora biti posle početka. Proverite unete podatke."
      );

      return;
    }

    if (!isFutureAvailabilityStart(result.data.pocetak)) {
      setCurrentMinute(getAvailabilityMinute());
      setError("Početak termina mora biti u budućnosti.");
      return;
    }

    actionInProgress.current = true;
    setBusy(true);

    try {
      if (editingId !== null) {
        const updated = await updateAvailability(
          editingId,
          result.data
        );

        setAvailability((previous) =>
          previous.map((item) =>
            item.id === updated.id
              ? updated
              : item
          )
        );

        setMessage("Termin je uspešno izmenjen.");
      } else {
        const created = await createAvailability(
          result.data
        );

        setAvailability((previous) => [
          ...previous,
          created,
        ]);

        setMessage("Termin je uspešno dodat.");
      }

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
    } finally {
      actionInProgress.current = false;
      setBusy(false);
    }
  }

  async function handleDelete(item: Availability) {
    if (actionInProgress.current) return;

    const confirmed = window.confirm(
      "Da li ste sigurni da želite da obrišete ovaj termin?"
    );

    if (!confirmed) return;

    actionInProgress.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await deleteAvailability(item.id);

      setAvailability((previous) =>
        previous.filter(
          (slot) => slot.id !== item.id
        )
      );

      if (editingId === item.id) {
        closeForm();
      }

      setMessage("Termin je uspešno obrisan.");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Brisanje termina nije uspelo."
      );
    } finally {
      actionInProgress.current = false;
      setBusy(false);
    }
  }

  function employeeName(id: number | null) {
    if (id === null) {
      return isCompany
        ? "Bez dodeljenog zaposlenog"
        : "Sopstveni termin";
    }

    const employee = employees.find(
      (item) => item.id === id
    );

    if (!employee) {
      return "Zaposleni nije pronađen";
    }

    return `${employee.ime} ${employee.prezime}${
      employee.active ? "" : " (neaktivan)"
    }`;
  }

  function isAvailable(item: Availability) {
    if (
      !item.jeDostupno ||
      (currentMinute !== "" && toAvailabilityMinute(item.pocetak) <= currentMinute)
    ) return false;

    if (item.zaposleniId === null) return true;

    return employees.some(
      (employee) =>
        employee.id === item.zaposleniId &&
        employee.active
    );
  }

  const today = currentMinute.slice(0, 10);
  const isPastDate = Boolean(today && selectedDate && selectedDate < today);
  const minimumStart = currentMinute
    ? addAvailabilityMinutes(currentMinute, 1)
    : "";
  const minimumEnd = pocetak && pocetak >= minimumStart
    ? addAvailabilityMinutes(pocetak, 1)
    : minimumStart;

  const activeEmployees = employees.filter(
    (employee) => employee.active
  );

  const selectedInactiveEmployee = employees.find(
    (employee) =>
      String(employee.id) === zaposleniId &&
      !employee.active
  );

  const calendarAvailability = availability.map(
    (item) => ({
      ...item,
      pocetak: toAvailabilityMinute(item.pocetak),
      kraj: toAvailabilityMinute(item.kraj),
      jeDostupno: isAvailable(item),
    })
  );

  const dayStart = `${selectedDate}T00:00`;

  const nextDay = selectedDate
    ? new Date(`${selectedDate}T12:00:00`)
    : new Date();

  nextDay.setDate(nextDay.getDate() + 1);

  const dayEnd = `${localDate(nextDay)}T00:00`;

  const selectedAvailability = availability
    .filter(
      (item) =>
        toAvailabilityMinute(item.pocetak) < dayEnd &&
        toAvailabilityMinute(item.kraj) > dayStart
    )
    .sort((a, b) =>
      toAvailabilityMinute(a.pocetak).localeCompare(
        toAvailabilityMinute(b.pocetak)
      )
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
            disabled={
              !loaded ||
              !selectedDate ||
              !currentMinute ||
              isPastDate ||
              loadFailed ||
              busy
            }
            className="rounded-lg bg-[#16A6A1] px-6 py-3 font-semibold text-white hover:bg-[#138985] disabled:opacity-50"
          >
            + Novi termin
          </button>
        </div>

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

            <fieldset
              disabled={busy}
              className="space-y-4"
            >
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
                    min={minimumStart}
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
                    min={minimumEnd}
                    value={kraj}
                    onChange={(e) =>
                      setKraj(e.target.value)
                    }
                    className={inputStyle}
                    required
                  />
                </div>
              </div>

              {isCompany && (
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

                    {selectedInactiveEmployee && (
                      <option
                        value={selectedInactiveEmployee.id}
                        disabled
                      >
                        {selectedInactiveEmployee.ime}{" "}
                        {selectedInactiveEmployee.prezime}
                        {" (neaktivan)"}
                      </option>
                    )}

                    {activeEmployees.map((employee) => (
                      <option
                        key={employee.id}
                        value={employee.id}
                      >
                        {employee.ime} {employee.prezime}
                      </option>
                    ))}
                  </select>

                  {selectedInactiveEmployee && (
                    <p className="mt-2 text-sm text-red-600">
                      Izaberite aktivnog zaposlenog ili
                      termin bez dodeljenog zaposlenog.
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={
                    busy ||
                    Boolean(selectedInactiveEmployee)
                  }
                  className="rounded-lg bg-[#16A6A1] px-6 py-3 font-semibold text-white hover:bg-[#138985] disabled:opacity-50"
                >
                  {busy
                    ? "Čuvanje..."
                    : editingId !== null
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
            </fieldset>
          </form>
        )}

        {!loaded || !selectedDate ? (
          <p className="text-gray-500">
            Učitavanje kalendara...
          </p>
        ) : loadFailed ? (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2"
          >
            Pokušaj ponovo
          </button>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <AvailabilityCalendar
              key={selectedDate.slice(0, 7)}
              availability={calendarAvailability}
              selectedDate={selectedDate}
              today={today}
              onSelectDate={setSelectedDate}
            />

            <section>
              <h2 className="mb-4 text-xl font-bold">
                Termini za{" "}
                {new Date(
                  `${selectedDate}T12:00:00`
                ).toLocaleDateString("sr-RS")}
              </h2>

              {isPastDate && (
                <p className="mb-4 rounded-lg bg-gray-100 p-3 text-sm text-gray-600">
                  Prethodni datumi služe za pregled istorije. Nije moguće dodati termin u prošlosti.
                </p>
              )}

              {selectedAvailability.length === 0 ? (
                <div className="rounded-xl bg-white p-8 text-center shadow-sm">
                  <h3 className="font-semibold">
                    Nema termina za izabrani datum
                  </h3>

                  <button
                    type="button"
                    disabled={busy || isPastDate}
                    onClick={openNewForm}
                    className="mt-4 rounded-lg bg-[#16A6A1] px-5 py-2 font-semibold text-white disabled:opacity-50"
                  >
                    Dodaj termin
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedAvailability.map((item) => {
                    const available = isAvailable(item);
                    const started = Boolean(
                      currentMinute &&
                      toAvailabilityMinute(item.pocetak) <= currentMinute
                    );
                    const ended = Boolean(
                      currentMinute &&
                      toAvailabilityMinute(item.kraj) <= currentMinute
                    );

                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl border-l-4 bg-white p-5 shadow-sm ${
                          available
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
                              available
                                ? "bg-teal-50 text-[#138985]"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {ended
                              ? "Prošao"
                              : started
                                ? "Započet"
                                : available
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
                            disabled={busy || started}
                            onClick={() =>
                              openEditForm(item)
                            }
                            className="rounded-lg border border-[#16A6A1] px-4 py-2 font-medium text-[#138985] hover:bg-teal-50 disabled:opacity-50"
                          >
                            Izmeni
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleDelete(item)
                            }
                            className="rounded-lg border border-red-200 px-4 py-2 font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            Obriši
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
