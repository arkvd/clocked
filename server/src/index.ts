import express from "express";
import pg from "pg";
import cors from "cors";
const app = express();
const PORT: number = parseInt(process.env.PORT || "3000", 10);
const { Pool } = pg;

const pool = new Pool({
  database: "clocked",
});

type Shift = {
  shiftDate: Date;
  shiftType: "fullDay" | "halfDay" | "customDay";
  shiftHours: number;
};

type ShiftType = Shift["shiftType"];

const MAX_SHIFT_HOURS = 8;

async function addShift(type: ShiftType, hours: number) {
  const dateObj: Date = new Date();
  const text =
    "insert into shifts(shift_date, shift_type, shift_hours) VALUES($1, $2, $3) returning id";
  const values = [dateObj, type, hours];
  const res = await pool.query(text, values);
  console.log(res.rows);
}

app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));
app.post("/shifts", async (req, res) => {
  try {
    const data = req.body;
    const intDataHours = parseFloat(data.shiftHours);
    if (
      intDataHours > MAX_SHIFT_HOURS ||
      intDataHours <= 0 ||
      Number.isNaN(intDataHours)
    ) {
      const error: any = new Error("Invalid Hours");
      error.status = 400;
      throw error;
    }
    await addShift(data.shiftType, data.shiftHours);

    res.json({
      status: 200,
      message: "Successfully received",
    });
  } catch (e: any) {
    let status;
    if (e.code === "23514") status = 400;
    else if (e.status) status = e.status;
    else status = 500;
    res.status(status).json({
      error: e.message || "Something went wrong",
    });
  }
});

app.get("/shifts", async (_req, res) => {
  const text = "select * from shifts";
  const response = await pool.query(text);
  const formattedRows = response.rows.map((row) => ({
    ...row,
    id: Number(row.id),
    shift_hours: Number(row.shift_hours),
  }));
  console.log(formattedRows);
  res.json(formattedRows);
});

app.get("/shifts/:id", async (req, res) => {
  const id = req.params.id;
  const text = "select * from shifts where id=$1";
  const response = await pool.query(text, [id]);
  res.json(response);
});

// TODO: 500 fallback + error middleware
app.delete("/shifts/:id", async (req, res) => {
  try {
    const request = req.params.id;
    if (!Number.isInteger(Number(request))) {
      const error: any = new Error("Invalid entry");
      error.status = 400;
      throw error;
    }
    const text = "delete from shifts where id=$1 returning *";
    const response = await pool.query(text, [request]);
    if (response.rowCount == 0) {
      const error: any = new Error("Not Found");
      error.status = 404;
      throw error;
    }
    res.json({
      status: 200,
      message: `Successfully deleted: Shift ID-${response.rows[0].id}`,
    });
  } catch (e: any) {
    const status = e.status;
    res.status(status).json({
      error: e.message || "Something went wrong",
    });
  }
});

app.put("/shifts/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const body = req.body;
    const value = [body.shiftType, body.shiftHours, id];
    const text =
      "update shifts set shift_type = $1, shift_hours = $2 where id=$3 returning *";
    const response = await pool.query(text, value);
    if (response.rowCount == 0) {
      const error: any = new Error("Not Found");
      error.status = 404;
      throw error;
    }
    res.json({
      status: 200,
      data: response.rows,
    });
  } catch (e: any) {
    const status = e.status;
    res.status(status).json({
      error: e.message || "Something went wrong",
    });
  }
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
  try {
    const pattern = /^\d{4}-\d{2}-[12]$/;
    if (!req.params.period.match(pattern)) {
      throw new Error("invalid input");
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
      console.log(dateBefore);
    } else {
      dateFrom = midPeriod;
      dateBefore = `${nextYear}-${nextMonth}-1`;
      console.log(dateBefore);
    }
    const response = await pool.query(text, [dateFrom, dateBefore]);
    res.json(response.rows);
  } catch (e: any) {
    res.json(e.message);
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
