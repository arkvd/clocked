import { type Request, type Response } from "express";
import { HttpError } from "../middleware/errorHandler.js";
import { db } from "../config/db.js";
import { getPeriodRange, validateData } from "../utils/utils.js";
import {
  BaseShiftSchema,
  IDSchema,
  LoginSchema,
  PeriodSchema,
  RegisterSchema,
  RequestSchema,
} from "../schemas/schemas.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { JWT_KEY } from "../config/env.js";

export const createShift = async (req: Request, res: Response) => {
  const data = validateData(BaseShiftSchema, req.body);
  const user = req.user;
  if (!user) throw new HttpError("Please Log in.", 401);
  const shiftDate = data.shiftDate ?? new Date();
  const text =
    "insert into shifts(shift_date, shift_type, shift_hours, user_id) VALUES($1, $2, $3, $4) returning id";
  const values = [shiftDate, data.shiftType, data.shiftHours, user.id];
  await db.query(text, values);
  res.status(201).json({ message: "Created Shift." });
};

export const getShifts = async (req: Request, res: Response) => {
  const user = req.user;
  if (!user) throw new HttpError("Please Log in.", 401);
  const text =
    "select * from shifts where user_id = $1 order by shift_date asc";
  const response = await db.query(text, [user.id]);
  res.status(200).json(response.rows);
};

export const getShiftByID = async (req: Request, res: Response) => {
  const { id } = validateData(IDSchema, req.params);
  const user = req.user;
  if (!user) throw new HttpError("Please Log in.", 401);
  const text = "select * from shifts where id=$1 and user_id=$2";
  const response = await db.query(text, [id, user.id]);
  if (response.rowCount == 0) {
    throw new HttpError("Shift Not Found", 404);
  }
  res.status(200).json(response.rows[0]);
};

export const deleteShiftByID = async (req: Request, res: Response) => {
  const { id } = validateData(IDSchema, req.params);
  const user = req.user;
  if (!user) throw new HttpError("Please Log in.", 401);
  const text = "delete from shifts where id=$1 and user_id=$2 returning *";
  const response = await db.query(text, [id, user.id]);
  if (response.rowCount == 0) {
    throw new HttpError("Shift Not Found", 404);
  }
  res.status(200).json({
    message: `Successfully deleted: Shift ID-${response.rows[0].id}`,
  });
};

export const editShiftByID = async (req: Request, res: Response) => {
  const data = validateData(RequestSchema, {
    params: req.params,
    body: req.body,
  });
  const id = data.params.id;
  const body = data.body;
  const user = req.user;
  if (!user) throw new HttpError("Please Log in.", 401);
  const value = [body.shiftDate, body.shiftType, body.shiftHours, id, user.id];
  const text =
    "update shifts set shift_date = $1, shift_type = $2, shift_hours = $3 where id=$4 and user_id=$5 returning *";
  const response = await db.query(text, value);
  if (response.rowCount == 0) {
    throw new HttpError("Shift Not Found", 404);
  }
  res.status(200).json({ message: "Shift Updated." });
};

export const getShiftsSumByPeriod = async (req: Request, res: Response) => {
  const validation = validateData(PeriodSchema, req.params);
  const data = validation.period.split("-");
  const user = req.user;
  if (!user) throw new HttpError("Please Log in.", 401);
  const [dateFrom, dateBefore] = getPeriodRange(data);
  const text =
    "select coalesce(sum(shift_hours), 0) as sum from shifts where shift_date >= $1 and shift_date < $2 and user_id=$3";
  const response = await db.query(text, [dateFrom, dateBefore, user.id]);
  res.status(200).json(response.rows[0]);
};

export const getShiftsByPeriod = async (req: Request, res: Response) => {
  const validation = validateData(PeriodSchema, req.params);
  const data = validation.period.split("-");
  const user = req.user;
  if (!user) throw new HttpError("Please Log in.", 401);
  const [dateFrom, dateBefore] = getPeriodRange(data);
  const text =
    "select * from shifts where shift_date >= $1 and shift_date < $2 and user_id=$3 order by shift_date asc";
  const response = await db.query(text, [dateFrom, dateBefore, user.id]);
  res.status(200).json(response.rows);
};

const userExists = async (name: string) => {
  const text = `select id, username, password_hash, is_approved from users where username = $1;`;
  const response = await db.query(text, [name]);
  return response.rows[0] ?? null;
};

export const registerUser = async (req: Request, res: Response) => {
  const data = validateData(RegisterSchema, req.body);
  const { username, password } = data;
  const user = await userExists(username);
  if (user)
    throw new HttpError(
      "The username is taken. Please try again with different name.",
      409,
    );
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  const text = `insert into users(username, password_hash) values($1, $2) returning username`;
  const response = await db.query(text, [username, hashedPassword]);

  res.status(201).json({ message: `Welcome: ${response.rows[0].username}` });
};

export const loginUser = async (req: Request, res: Response) => {
  const data = validateData(LoginSchema, req.body);
  const { username, password } = data;

  const user = await userExists(username);
  if (!user) throw new HttpError("Invalid username or password.", 401);

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) throw new HttpError("Invalid username or password.", 401);

  if (!user.is_approved) throw new HttpError("Approval is pending..", 403);

  const payload = {
    id: user.id,
    username: user.username,
    role: user.role,
  };
  const token = jwt.sign(payload, JWT_KEY, { expiresIn: "365d" });

  res.status(200).json({
    message: "Login successful",
    token: token,
  });
};

export const getUsers = async (req: Request, res: Response) => {
  const user = req.user;
  if (!user) throw new HttpError("Please Log in.", 401);
  const text =
    "select id, role, username, is_approved from users where role = $1";
  const response = await db.query(text, ["user"]);
  res.status(200).json(response.rows);
};

export const approveUserByID = async (req: Request, res: Response) => {
  const { id } = validateData(IDSchema, req.params);
  const text = `update users set is_approved = $1 where id = $2 returning username`;
  const response = await db.query(text, [true, id]);
  if (response.rowCount == 0) {
    throw new HttpError("User Not Found", 404);
  }
  res.status(200).json({
    message: `Successfully approved user: ${response.rows[0].username}`,
  });
};
