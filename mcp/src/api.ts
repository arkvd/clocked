import { authRequest } from "./utils.ts";

const token = process.env.TOKEN;

interface IData {
  message: string;
  error?: {
    message: string;
  };
}

export let errorMsg: string;

export async function createShift(
  date: string | undefined,
  type: string,
  hours: number,
) {
  if (!token) {
    errorMsg = "Token wasn't found. Please log in again.";
    return;
  }
  const body = {
    shiftDate: date,
    shiftType: type,
    shiftHours: hours,
  };
  const response = await fetch(
    "http://localhost:3000/api/shifts",
    authRequest("POST", token, body),
  );
  const data: IData = await response.json();

  if (!response.ok) {
    console.error(data.error?.message);
    errorMsg = data.error?.message ?? "Couldn't create the shift";
    return;
  }
  return data;
}

export async function getHours(period: string) {
  if (!token) {
    errorMsg = "Token wasn't found. Please log in again.";
    return;
  }
  const response = await fetch(
    `http://localhost:3000/api/shifts/period/${period}/sum`,
    authRequest("GET", token),
  );
  const data = await response.json();

  if (!response.ok) {
    errorMsg = data.error?.message ?? "Couldn't get the hours";
    return;
  }

  if (data.sum === 0) {
    data.sum = "There's no hours in this period";
  }

  return data.sum;
}
