import pg from "pg";
import { DATABASE } from "./env.js";

pg.types.setTypeParser(pg.types.builtins.NUMERIC, (val) => parseFloat(val));
pg.types.setTypeParser(pg.types.builtins.INT8, (val) => Number(val));

const { Pool } = pg;

export const db = new Pool({
  connectionString: DATABASE,
  ssl:
    process.env.NODE_ENV === "production"
      ? {
          rejectUnauthorized: false,
        }
      : false,
});
