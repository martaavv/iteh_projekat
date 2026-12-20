"use client";

import { useEffect, useRef, useState } from "react";

import EmployeeForm from "@/components/employees/EmployeeForm";

import type { EmployeeData } from "@/lib/validations/employee";

import {
  getMyEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  type Employee,
} from "@/lib/api/employees-client";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [editingEmployee, setEditingEmployee] =
    useState<Employee | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const actionInProgress = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await getMyEmployees();

        if (!cancelled) {
          setEmployees(data);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadFailed(true);
          setError(
            error instanceof Error
              ? error.message
              : "Nije moguće učitati zaposlene."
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
    };
  }, []);

  async function handleSubmit(data: EmployeeData) {
    if (actionInProgress.current) return;

    actionInProgress.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (editingEmployee) {
        const updated = await updateEmployee(
          editingEmployee.id,
          data
        );

        setEmployees((previous) =>
          previous.map((employee) =>
            employee.id === updated.id
              ? updated
              : employee
          )
        );

        setMessage(
          "Podaci o zaposlenom su uspešno izmenjeni."
        );
      } else {
        const created = await createEmployee(data);

        setEmployees((previous) => [
          ...previous,
          created,
        ]);

        setMessage("Zaposleni je uspešno dodat.");
      }

      setEditingEmployee(null);
      setShowForm(false);
    } finally {
      actionInProgress.current = false;
      setBusy(false);
    }
  }

  function handleEdit(employee: Employee) {
    setMessage("");
    setError("");
    setEditingEmployee(employee);
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleDelete(employee: Employee) {
    if (actionInProgress.current) return;

    const confirmed = window.confirm(
      `Da li ste sigurni da želite da obrišete zaposlenog ${employee.ime} ${employee.prezime}?`
    );

    if (!confirmed) return;

    actionInProgress.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await deleteEmployee(employee.id);

      setEmployees((previous) =>
        previous.filter(
          (item) => item.id !== employee.id
        )
      );

      if (editingEmployee?.id === employee.id) {
        setEditingEmployee(null);
        setShowForm(false);
      }

      setMessage("Zaposleni je uspešno obrisan.");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Brisanje zaposlenog nije uspelo."
      );
    } finally {
      actionInProgress.current = false;
      setBusy(false);
    }
  }

  async function handleToggleActive(employee: Employee) {
    if (actionInProgress.current) return;

    const confirmed = window.confirm(
      `Da li želite da ${
        employee.active ? "deaktivirate" : "aktivirate"
      } zaposlenog ${employee.ime} ${employee.prezime}?`
    );

    if (!confirmed) return;

    actionInProgress.current = true;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const updated = await updateEmployee(
        employee.id,
        {
          active: !employee.active,
        }
      );

      setEmployees((previous) =>
        previous.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      if (editingEmployee?.id === employee.id) {
        setEditingEmployee(null);
        setShowForm(false);
      }

      setMessage(
        updated.active
          ? "Zaposleni je uspešno aktiviran."
          : "Zaposleni je uspešno deaktiviran."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Promena statusa zaposlenog nije uspela."
      );
    } finally {
      actionInProgress.current = false;
      setBusy(false);
    }
  }

  function handleCancel() {
    setShowForm(false);
    setEditingEmployee(null);
  }

  return (
    <main className="min-h-screen bg-[#F5F7FA] p-4 text-[#172B4D] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Zaposleni
            </h1>

            <p className="mt-2 text-gray-500">
              Upravljajte zaposlenima u svom preduzeću.
            </p>
          </div>

          <button
            type="button"
            disabled={!loaded || loadFailed || busy}
            onClick={() => {
              setEditingEmployee(null);
              setMessage("");
              setError("");
              setShowForm(true);
            }}
            className="rounded-lg bg-[#16A6A1] px-6 py-3 font-semibold text-white hover:bg-[#138985] disabled:opacity-50"
          >
            + Novi zaposleni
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
          <EmployeeForm
            key={editingEmployee?.id ?? "new"}
            initialData={editingEmployee ?? undefined}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        )}

        <h2 className="mb-4 text-2xl font-bold">
          Lista zaposlenih ({employees.length})
        </h2>

        {!loaded ? (
          <p className="text-gray-500">
            Učitavanje zaposlenih...
          </p>
        ) : loadFailed ? (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2"
          >
            Pokušaj ponovo
          </button>
        ) : employees.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-semibold">
              Nemate dodatih zaposlenih
            </h3>

            <p className="mt-2 text-gray-500">
              Dodajte prvog zaposlenog u svoje preduzeće.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-md">
            <table className="w-full text-left">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="p-4">Ime i prezime</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Telefon</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Akcije</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="p-4 font-semibold">
                      {employee.ime} {employee.prezime}
                    </td>

                    <td className="p-4 text-gray-600">
                      {employee.email || "—"}
                    </td>

                    <td className="p-4 text-gray-600">
                      {employee.telefon || "—"}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-medium ${
                          employee.active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {employee.active
                          ? "Aktivan"
                          : "Neaktivan"}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleEdit(employee)}
                          className="rounded-lg border border-[#16A6A1] px-4 py-2 font-medium text-[#138985] hover:bg-teal-50 disabled:opacity-50"
                        >
                          Izmeni
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleToggleActive(employee)
                          }
                          className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                        >
                          {employee.active
                            ? "Deaktiviraj"
                            : "Aktiviraj"}
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleDelete(employee)
                          }
                          className="rounded-lg border border-red-200 px-4 py-2 font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          Obriši
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}