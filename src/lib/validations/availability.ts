import { z } from "zod";

const availabilityClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Belgrade",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function getAvailabilityMinute(now = new Date()) {
  const parts = Object.fromEntries(
    availabilityClock
      .formatToParts(now)
      .map(({ type, value }) => [type, value])
  );

  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function toAvailabilityMinute(value: string) {
  return value.replace(" ", "T").slice(0, 16);
}

export function isFutureAvailabilityStart(
  value: string,
  now = new Date()
) {
  const minute = toAvailabilityMinute(value);
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(minute) &&
    minute > getAvailabilityMinute(now);
}

export function addAvailabilityMinutes(value: string, minutes: number) {
  const date = new Date(`${toAvailabilityMinute(value)}:00Z`);
  if (!Number.isFinite(date.getTime())) return "";
  date.setUTCMinutes(date.getUTCMinutes() + minutes);
  return date.toISOString().slice(0, 16);
}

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
