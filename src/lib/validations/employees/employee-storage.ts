import type { EmployeeData } from "@/lib/validations/employee";

export type Employee = EmployeeData & {
  id: number;
};

const STORAGE_KEY = "servisplus-demo-employees";

const initialEmployees: Employee[] = [
  {
    id: 1,
    ime: "Marko",
    prezime: "Marković",
    email: "marko@example.com",
    telefon: "0601234567",
  },
  {
    id: 2,
    ime: "Jovana",
    prezime: "Jovanović",
    email: "jovana@example.com",
    telefon: "0611234567",
  },
];

export function loadEmployees(): Employee[] {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return initialEmployees;
  }

  try {
    const parsed = JSON.parse(saved);

    return Array.isArray(parsed)
      ? parsed
      : initialEmployees;
  } catch {
    return initialEmployees;
  }
}

export function saveEmployees(employees: Employee[]) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(employees)
  );
}

export function addEmployee(data: EmployeeData) {
  const employees = loadEmployees();

  const employee: Employee = {
    ...data,
    id: Math.max(0, ...employees.map((e) => e.id)) + 1,
  };

  saveEmployees([...employees, employee]);

  return employee;
}

export function editEmployee(
  id: number,
  data: EmployeeData
) {
  const employees = loadEmployees();

  saveEmployees(
    employees.map((employee) =>
      employee.id === id
        ? { ...employee, ...data }
        : employee
    )
  );
}

export function removeEmployee(id: number) {
  const employees = loadEmployees();

  saveEmployees(
    employees.filter((employee) => employee.id !== id)
  );
}