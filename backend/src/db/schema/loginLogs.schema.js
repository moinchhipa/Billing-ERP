import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./users.schema.js";

export const loginLogs = pgTable("login_logs", {
  id: serial("id").primaryKey(),

  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),

  email: varchar("email", { length: 255 }).notNull(),

  event: varchar("event", { length: 50 }).notNull(),

  ipAddress: varchar("ip_address", { length: 100 }),

  userAgent: text("user_agent"),

  success: boolean("success").notNull(),

  createdAt: timestamp("created_at").defaultNow(),
});
