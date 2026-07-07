import {sql} from "drizzle-orm";
import {db} from "../db/index.js";

await db.execute(sql`TRUNCATE TABLE "users" RESTART IDENTITY CASCADE`);

console.log("All tables truncated successfully");