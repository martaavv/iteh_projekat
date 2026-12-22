import { z } from "zod";

const dateTimeSchema = z.iso.datetime({
  local: true,
  precision: -1,
}).refine(
  (value) => !value.endsWith("Z"),
  { message: "Unesite lokalni datum i vreme." }
);

const availabilityFields = z.object({
  zaposleniId: z.number()
    .int()
    .positive()
    .max(Number.MAX_SAFE_INTEGER)
    .nullable()
    .optional(),

  pocetak: dateTimeSchema,

  kraj: dateTimeSchema,

  jeDostupno: z.boolean().optional(),
}).strict();

export const availabilitySchema =
  availabilityFields.refine(
    (data) => data.kraj > data.pocetak,
    {
      message: "Kraj termina mora biti posle pocetka.",
      path: ["kraj"],
    }
  );

export const updateAvailabilitySchema =
  availabilityFields.partial()
    .refine(
      (data) => Object.keys(data).length > 0,
      {
        message: "Potrebno je izmeniti bar jedno polje.",
      }
    )
    .refine(
      (data) =>
        data.pocetak === undefined ||
        data.kraj === undefined ||
        data.kraj > data.pocetak,
      {
        message: "Kraj termina mora biti posle pocetka.",
        path: ["kraj"],
      }
    );

export type AvailabilityData =
  z.infer<typeof availabilitySchema>;

export type UpdateAvailabilityData =
  z.infer<typeof updateAvailabilitySchema>;