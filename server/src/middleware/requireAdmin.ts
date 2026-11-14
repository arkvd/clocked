import type { Request, Response, NextFunction } from "express";
import { db } from "../config/db.js";
import { HttpError } from "./errorHandler.js";

export async function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  if (!req.user) throw new HttpError("Please log in", 401);
  const id = req.user.id;
  const text = `select role from users where id = $1`;
  const response = await db.query(text, [id]);

  if (response.rowCount == 0) {
    throw new HttpError("Role Not Found", 404);
  }

  const userRole = response.rows[0].role;
  if (userRole !== "admin") throw new HttpError("user is not admin", 403);
  next();
}
