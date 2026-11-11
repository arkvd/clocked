import { z, prettifyError } from "zod";
import { HttpError } from "../middleware/errorHandler.js";

export function validateData<T>(
  schema: z.ZodType<T>,
  data: unknown,
  status: number = 400,
) {
  const validation = schema.safeParse(data);
  if (!validation.success) {
    throw new HttpError(prettifyError(validation.error), status);
  }
  return validation.data;
}

export function incrementMonth(month: string) {
  const parsedMonth: number = parseInt(month);
  let nextMonth: number = parsedMonth + 1;
  if (nextMonth > 12) nextMonth = 1;
  return nextMonth;
}

export function incrementYear(year: string, period: string, nextMonth: number) {
  const currentYear = parseInt(year);
  let nextYear = currentYear;
  if (parseInt(period ?? "") === 2 && nextMonth === 1)
    nextYear = currentYear + 1;
  return nextYear;
}
