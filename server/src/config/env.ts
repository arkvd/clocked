function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is missing. Add it to your .env file.`);
  }
  return value;
}

export const JWT_KEY = required("ACCESS_JWT_KEY");
export const DATABASE = required("DATABASE_URL");
export const PORT = parseInt(process.env.PORT ?? "3000", 10);
export const ORIGIN = process.env.ORIGIN ?? "http://localhost:5173";
