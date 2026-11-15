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

export function getPeriodRange(data: string[]) {
  const [year, month, period] = data;
  const result = parseInt(period ?? "");
  const midPeriod = `${year}-${month}-16`;
  const nextMonth = incrementMonth(month ?? "");
  const nextYear = incrementYear(year ?? "", period ?? "", nextMonth);
  let dateFrom;
  let dateBefore;
  if (result === 1) {
    dateFrom = `${year}-${month}-1`;
    dateBefore = midPeriod;
  } else {
    dateFrom = midPeriod;
    dateBefore = `${nextYear}-${nextMonth}-1`;
  }
  return [dateFrom, dateBefore];
}
