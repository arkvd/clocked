import type { Request, Response, NextFunction } from "express";
import { JWT_KEY } from "../config/env.js";
import jwt from "jsonwebtoken";
import { HttpError } from "./errorHandler.js";
import { TokenPayloadSchema } from "../schemas/schemas.js";
import { validateData } from "../utils/utils.js";

export function authenticateToken(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) throw new HttpError("Please log in.", 401);

  jwt.verify(token, JWT_KEY, (err, user) => {
    if (err)
      throw new HttpError(
        "Your session expired or is invalid. Please log in again.",
        401,
      );
    req.user = validateData(TokenPayloadSchema, user, 401);
    next();
  });
}
