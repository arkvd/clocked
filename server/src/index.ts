import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import pg, { DatabaseError } from "pg";
import cors from "cors";
import { HttpError } from "./error.js";
const app = express();
const PORT: number = parseInt(process.env.PORT || "3000", 10);
const { Pool } = pg;

const pool = new Pool({
  database: "clocked",
});

// type Shift = {
//   shiftDate: Date;
//   shiftType: "fullDay" | "halfDay" | "customDay";
//   shiftHours: number;
// };
//
// type ShiftType = Shift["shiftType"];

const MAX_SHIFT_HOURS = 8;

app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));
app.post("/shifts", async (req, res) => {
  const data = req.body;
  const intDataHours = parseFloat(data.shiftHours);
  if (
    intDataHours > MAX_SHIFT_HOURS ||
    intDataHours <= 0 ||
    Number.isNaN(intDataHours)
  ) {
    throw new HttpError("Invalid Hours", 400);
  }
  const dateObj: Date = new Date();
  const text =
    "insert into shifts(shift_date, shift_type, shift_hours) VALUES($1, $2, $3) returning id";
  const values = [dateObj, data.shiftType, data.shiftHours];
  await pool.query(text, values);
  res.status(201).json({ message: "Created Shift." });
});

app.get("/shifts", async (_req, res) => {
  const text = "select * from shifts order by shift_date asc";
  const response = await pool.query(text);
  const formattedRows = response.rows.map((row) => ({
    ...row,
    id: Number(row.id),
    shift_hours: Number(row.shift_hours),
  }));
  res.status(200).json(formattedRows);
});

app.get("/shifts/:id", async (req, res) => {
  const id = req.params.id;
  if (!Number.isInteger(Number(id))) {
    throw new HttpError("Invalid Entry", 400);
  }
  const text = "select * from shifts where id=$1";
  const response = await pool.query(text, [id]);
  if (response.rowCount == 0) {
    throw new HttpError("Shift Not Found", 404);
  }
  res.status(200).json(response.rows[0]);
});

app.delete("/shifts/:id", async (req, res) => {
  const id = req.params.id;
  if (!Number.isInteger(Number(id))) {
    throw new HttpError("Invalid Entry", 400);
  }
  const text = "delete from shifts where id=$1 returning *";
  const response = await pool.query(text, [id]);
  if (response.rowCount == 0) {
    throw new HttpError("Shift Not Found", 404);
  }
  res.status(200).json({
    message: `Successfully deleted: Shift ID-${response.rows[0].id}`,
  });
});

app.put("/shifts/:id", async (req, res) => {
  const id = req.params.id;
  if (!Number.isInteger(Number(id))) {
    throw new HttpError("Invalid Entry", 400);
  }
  const body = req.body;
  const value = [body.shiftDate, body.shiftType, body.shiftHours, id];
  const text =
    "update shifts set shift_date = $1, shift_type = $2, shift_hours = $3 where id=$4 returning *";
  const response = await pool.query(text, value);
  if (response.rowCount == 0) {
    throw new HttpError("Shift Not Found", 404);
  }
  res.status(200).json({ message: "Shift Updated." });
});

function incrementMonth(month: string) {
  const parsedMonth: number = parseInt(month);
  let nextMonth: number = parsedMonth + 1;
  if (nextMonth > 12) nextMonth = 1;
  return nextMonth;
}

function incrementYear(year: string, period: string, nextMonth: number) {
  const currentYear = parseInt(year);
  let nextYear = currentYear;
  if (parseInt(period ?? "") === 2 && nextMonth === 1)
    nextYear = currentYear + 1;
  return nextYear;
}

app.get("/shifts/period/:period", async (req, res) => {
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
    "select sum(shift_hours) from shifts where shift_date >= $1 and shift_date < $2";
  if (result === 1) {
    dateFrom = `${year}-${month}-1`;
    dateBefore = midPeriod;
  } else {
    dateFrom = midPeriod;
    dateBefore = `${nextYear}-${nextMonth}-1`;
  }
  const response = await pool.query(text, [dateFrom, dateBefore]);
  res.status(200).json(response.rows);
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    console.error(`[Error Caught]: ${err.message}`);
    return res.status(err.status).json({
      ok: false,
      error: {
        message: err.message,
      },
    });
  } else if (err instanceof DatabaseError) {
    console.error(`[Error Caught]: ${err.message}`);
    if (err.code == "23514") {
      return res.status(400).json({
        ok: false,
        error: {
          message:
            "The value you entered is invalid. Please check the field and try again.",
        },
      });
    }
  }
  const serverErr = err as Error;
  console.error(`[Error Caught]: ${serverErr.message}`);
  return res.status(500).json({
    ok: false,
    error: {
      message: "Internal server error",
    },
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
