import { apiRequest } from "@/lib/api/api-client";

import type {
  EmployeeData,
  UpdateEmployeeData,
} from "@/lib/validations/employee";

// Tip podataka koje vraća backend
type EmployeeResponse = {
  id: number;
  providerProfileId: number;
  ime: string;
  prezime: string;
  email: string | null;
  telefon: string | null;
};

// Tip podataka koji koristi frontend
export type Employee = EmployeeData & {
  id: number;
  providerProfileId: number;
};

// Prilagođavanje podataka za frontend
function normalizeEmployee(
  employee: EmployeeResponse
): Employee {
  return {
    id: employee.id,
    providerProfileId: employee.providerProfileId,
    ime: employee.ime,
    prezime: employee.prezime,
    email: employee.email ?? "",
    telefon: employee.telefon ?? "",
  };
}

// Pregled zaposlenih u sopstvenom preduzeću
export async function getMyEmployees(): Promise<Employee[]> {
  const employees = await apiRequest<EmployeeResponse[]>(
    "/api/employees"
  );

  return employees.map(normalizeEmployee);
}

// Dodavanje novog zaposlenog
export async function createEmployee(
  data: EmployeeData
): Promise<Employee> {
  const employee = await apiRequest<EmployeeResponse>(
    "/api/employees",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  return normalizeEmployee(employee);
}

// Izmena postojećeg zaposlenog
export async function updateEmployee(
  id: number,
  data: UpdateEmployeeData
): Promise<Employee> {
  const employee = await apiRequest<EmployeeResponse>(
    `/api/employees/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );

  return normalizeEmployee(employee);
}

// Brisanje zaposlenog
export async function deleteEmployee(
  id: number
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/api/employees/${id}`,
    {
      method: "DELETE",
    }
  );
}