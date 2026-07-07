import { users } from "./users.schema.js";
import {
  date,
  integer,
  numeric,
  pgEnum,
  pgTable,
  serial,
  varchar,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),

  userId: integer("user_id").references(() => users.id, {
    onDelete: "set null",
  }),

  action: varchar("action", {
    length: 255,
  }).notNull(),

  tableName: varchar("table_name", {
    length: 255,
  }).notNull(),

  recordId: integer("record_id").notNull(),

  oldValues: jsonb("old_values"),

  newValues: jsonb("new_values"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});
