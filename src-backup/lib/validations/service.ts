import { z } from "zod";

export const serviceSchema = z.object({
  name: z.string().trim().min(1).max(150),

  opis: z.string().trim().max(2000),

  cena: z.number().finite().min(0).max(99999999.99),

  durationMinutes: z.number().int().positive().max(2147483647),

  kategorija: z.string().trim().min(1).max(100),
}).strict();

export const updateServiceSchema = serviceSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: "Potrebno je izmeniti bar jedno polje." }
  );

export type ServiceData = z.infer<typeof serviceSchema>;

export type UpdateServiceData = z.infer<typeof updateServiceSchema>;