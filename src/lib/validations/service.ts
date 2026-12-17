import { z } from "zod";

export const serviceSchema = z.object({
  name: z.string().trim().min(1).max(150),

  opis: z.string().trim().max(2000),

  cena: z.number().finite().min(0).max(99999999.99),

  durationMinutes: z.number().int().positive(),

  kategorija: z.string().trim().min(1).max(100),
});

export type ServiceData = z.infer<typeof serviceSchema>;