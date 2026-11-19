export interface Shift {
  id: number
  shift_date: string
  shift_type: string
  shift_hours: number
}

export interface IError {
  message: string
  token?: string
  error?: {
    message: string
  }
}

export interface IToken {
  token: string
}

export interface Period {
  sum: number
}

export type ShiftType = "fullDay" | "halfDay" | "customDay"
export const shiftTypes: Record<ShiftType, string> = {
  fullDay: "Full day",
  halfDay: "Half day",
  customDay: "Custom",
}

export type HTTPRequestType = "GET" | "POST" | "DELETE" | "PUT"
