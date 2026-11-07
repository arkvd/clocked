import { type Request, type Response, type NextFunction } from "express";
import { DatabaseError } from "pg";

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
  console.error(`[Error Caught]: ${err}`);
  return res.status(500).json({
    ok: false,
    error: {
      message: "Internal server error",
    },
  });
};
