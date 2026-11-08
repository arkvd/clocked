import pg from "pg";

pg.types.setTypeParser(pg.types.builtins.NUMERIC, (val) => parseFloat(val));
pg.types.setTypeParser(pg.types.builtins.INT8, (val) => Number(val));

const { Pool } = pg;

export const db = new Pool({
  database: "clocked",
});
