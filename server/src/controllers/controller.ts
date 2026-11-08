import { type Request, type Response } from "express";
import { HttpError } from "../middleware/errorHandler.js";
import { db } from "../config/db.js";
import { incrementMonth, incrementYear } from "../middleware/utils.js";
import { prettifyError, z } from "zod";

// type Shift = {
//   shiftDate: Date;
//   shiftType: "fullDay" | "halfDay" | "customDay";
//   shiftHours: number;
// };
// type ShiftType = Shift["shiftType"];

const MAX_SHIFT_HOURS = 8;

interface IDParams {
  id: string;
}

const ShiftSchema = z.object({
  shiftDate: z.iso.date().optional(),
  shiftType: z.enum(["fullDay", "halfDay", "customDay"]),
  shiftHours: z.coerce.number().positive().max(MAX_SHIFT_HOURS),
});

export const createShift = async (req: Request, res: Response) => {
  const validation = ShiftSchema.safeParse(req.body);
  if (!validation.success) {
    throw new HttpError(prettifyError(validation.error), 400);
  }
  const data = validation.data;
  const shiftDate = data.shiftDate ?? new Date();
  const text =
    "insert into shifts(shift_date, shift_type, shift_hours) VALUES($1, $2, $3) returning id";
  const values = [shiftDate, data.shiftType, data.shiftHours];
  await db.query(text, values);
  res.status(201).json({ message: "Created Shift." });
};

export const getShifts = async (_req: Request, res: Response) => {
  const text = "select * from shifts order by shift_date asc";
  const response = await db.query(text);
  res.status(200).json(response.rows);
};

export const getShiftByID = async (req: Request<IDParams>, res: Response) => {
  const id = req.params.id;
  if (!Number.isInteger(Number(id))) {
    throw new HttpError("Invalid Entry", 400);
  }
  const text = "select * from shifts where id=$1";
  const response = await db.query(text, [id]);
  if (response.rowCount == 0) {
    throw new HttpError("Shift Not Found", 404);
  }
  res.status(200).json(response.rows[0]);
};

export const deleteShiftByID = async (
  req: Request<IDParams>,
  res: Response,
) => {
  const id = req.params.id;
  if (!Number.isInteger(Number(id))) {
    throw new HttpError("Invalid Entry", 400);
  }
  const text = "delete from shifts where id=$1 returning *";
  const response = await db.query(text, [id]);
  if (response.rowCount == 0) {
    throw new HttpError("Shift Not Found", 404);
  }
  res.status(200).json({
    message: `Successfully deleted: Shift ID-${response.rows[0].id}`,
  });
};

export const editShiftByID = async (req: Request<IDParams>, res: Response) => {
  const id = req.params.id;
  if (!Number.isInteger(Number(id))) {
    throw new HttpError("Invalid Entry", 400);
  }
  const body = req.body;
  const value = [body.shiftDate, body.shiftType, body.shiftHours, id];
  const text =
    "update shifts set shift_date = $1, shift_type = $2, shift_hours = $3 where id=$4 returning *";
  const response = await db.query(text, value);
  if (response.rowCount == 0) {
    throw new HttpError("Shift Not Found", 404);
  }
  res.status(200).json({ message: "Shift Updated." });
};

interface PeriodParams {
  period: string;
}

export const getShiftsByPeriod = async (
  req: Request<PeriodParams>,
  res: Response,
) => {
  const pattern = /^\d{4}-\d{2}-[12]$/;
  if (!req.params.period.match(pattern)) {
    throw new HttpError("Invalid entry", 400);
  }
  const data = req.params.period.split("-");
  const [year, month, period] = data;
  const result: number = parseInt(period ?? "");
  const midPeriod = `${year}-${month}-16`;
  const nextMonth = incrementMonth(month ?? "");
  const nextYear = incrementYear(year ?? "", period ?? "", nextMonth);
  let dateFrom;
  let dateBefore;
  const text =
    "select coalesce(sum(shift_hours), 0) as sum from shifts where shift_date >= $1 and shift_date < $2";
  if (result === 1) {
    dateFrom = `${year}-${month}-1`;
    dateBefore = midPeriod;
  } else {
    dateFrom = midPeriod;
    dateBefore = `${nextYear}-${nextMonth}-1`;
  }
  const response = await db.query(text, [dateFrom, dateBefore]);
  res.status(200).json(response.rows);
};
