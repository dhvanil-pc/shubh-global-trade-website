import { writeFileSync } from "node:fs";
import { seedSql } from "./seed-sql";

/** Writes supabase/3_seed.sql. Run with: npm run seed:sql */
writeFileSync(new URL("../supabase/3_seed.sql", import.meta.url), seedSql());
console.log("supabase/3_seed.sql written");
