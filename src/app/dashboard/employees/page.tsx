"use client";

import { useEffect, useState } from "react";

import EmployeeForm from "@/components/employees/EmployeeForm";

import type { EmployeeData } from "@/lib/validations/employee";

import {
  loadEmployees,
  addEmployee,
  editEmployee,
  removeEmployee,
  type Employee,
} from "@/lib/validations/employees/employee-storage";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);

  const [editingEmployee, setEditingEmployee] =
    useState<Employee | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      setEmployees(loadEmployees());
    } catch {
      setError("Nije moguće učitati zaposlene.");
    } finally {
      setLoaded(true);
    }
  }, []);

  function handleSubmit(data: EmployeeData) {
    setError("");

    if (editingEmployee) {
      editEmployee(editingEmployee.id, data);
      setMessage("Podaci o zaposlenom su uspešno izmenjeni.");
    } else {
      addEmployee(data);
      setMessage("Zaposleni je uspešno dodat.");
    }

    setEmployees(loadEmployees());
    setEditingEmployee(null);
    setShowForm(false);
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

  function handleDelete(employee: Employee) {
    const confirmed = window.confirm(
      `Da li ste sigurni da želite da obrišete zaposlenog ${employee.ime} ${employee.prezime}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      removeEmployee(employee.id);
      setEmployees(loadEmployees());

      if (editingEmployee?.id === employee.id) {
        setEditingEmployee(null);
        setShowForm(false);
      }

      setMessage("Zaposleni je uspešno obrisan.");
    } catch {
      setError("Brisanje zaposlenog nije uspelo.");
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
            onClick={() => {
              setEditingEmployee(null);
              setMessage("");
              setError("");
              setShowForm(true);
            }}
            className="rounded-lg bg-[#16A6A1] px-6 py-3 font-semibold text-white hover:bg-[#138985]"
          >
            + Novi zaposleni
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
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(employee)}
                          className="rounded-lg border border-[#16A6A1] px-4 py-2 font-medium text-[#138985] hover:bg-teal-50"
                        >
                          Izmeni
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(employee)}
                          className="rounded-lg border border-red-200 px-4 py-2 font-medium text-red-600 hover:bg-red-50"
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