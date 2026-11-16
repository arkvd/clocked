import { z } from "zod";

const MAX_SHIFT_HOURS = 8;

export const BaseShiftSchema = z.object({
  shiftDate: z.iso.datetime({ offset: true }).optional(),
  shiftType: z.enum(["fullDay", "halfDay", "customDay"]),
  shiftHours: z.coerce.number().positive().max(MAX_SHIFT_HOURS),
});

export const IDSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const DateShiftSchema = BaseShiftSchema.extend({
  shiftDate: z.iso.datetime({ offset: true }),
});

export const RequestSchema = z.object({
  params: IDSchema,
  body: DateShiftSchema,
});

export const PeriodSchema = z.object({
  period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-[12]$/),
});

export const RegisterSchema = z.object({
  username: z
    .string("Enter a username.")
    .toLowerCase()
    .min(4, "Username must be at least 4 characters.")
    .max(50, "Username can be at most 50 characters."),
  password: z
    .string("Enter a password.")
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password can be at most 72 characters."),
});

export const LoginSchema = z.object({
  username: z.string().toLowerCase().nonempty("Enter a username."),
  password: z.string().nonempty("Enter a password."),
});

export const TokenPayloadSchema = z.object({
  id: z.number(),
  username: z.string().min(4).max(50),
  role: z.enum(["user", "admin"]).default("user"),
});
