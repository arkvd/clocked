import { type Request, type Response, type NextFunction } from "express";
import { DatabaseError } from "pg";

const DB_ERRORS = [
  {
    code: "23505",
    status: 409,
    message: "The username is taken. Please try again with different name.",
  },
  {
    code: "23514",
    status: 400,
    message:
      "The value you entered is invalid. Please check the field and try again.",
  },
];

export class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "HttpError";
    if ("captureStackTrace" in Error) {
      Error.captureStackTrace(this, HttpError);
    }
  }
}

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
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
    const match = DB_ERRORS.find((e) => e.code === err.code);
    if (match) {
      return res.status(match.status).json({
        ok: false,
        error: {
          message: match.message,
        },
      });
    }
  }
  console.error(`[Error Caught]: ${err}`);
  return res.status(500).json({
    ok: false,
    error: {
      message: "Internal server error",
    },
  });
};
