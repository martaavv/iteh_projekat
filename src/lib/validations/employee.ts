import { z } from "zod";

export const employeeSchema = z.object({
  ime: z.string().trim().min(1).max(100),

  prezime: z.string().trim().min(1).max(100),

  email: z.string().trim().email().max(150)
    .nullable().optional(),

  telefon: z.string().trim().max(30)
    .nullable().optional(),
}).strict();

export const updateEmployeeSchema = employeeSchema
  .extend({
    active: z.boolean(),
  })
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: "Potrebno je izmeniti bar jedno polje." }
  );

export type EmployeeData = z.infer<typeof employeeSchema>;

export type UpdateEmployeeData = z.infer<
  typeof updateEmployeeSchema
>;