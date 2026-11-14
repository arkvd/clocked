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
  username: z.string().min(4).max(50),
  password: z.string().min(8).max(72),
});

export const LoginSchema = z.object({
  username: z.string().nonempty(),
  password: z.string().nonempty(),
});

export const TokenPayloadSchema = z.object({
  id: z.number(),
  username: z.string().min(4).max(50),
  role: z.enum(["user", "admin"]).default("user"),
});
