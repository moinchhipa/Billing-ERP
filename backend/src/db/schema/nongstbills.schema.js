import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  numeric,
  date,
} from "drizzle-orm/pg-core";
import { organizations } from "./organization.schema.js";
import { users } from "./users.schema.js";

export const nonGstBills = pgTable("non_gst_bills", {
  id: serial("id").primaryKey(),

  orgId: integer("org_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),

  category: varchar("category", { length: 50 }).notNull().default("software"),

  description: text("description"),

  customerName: varchar("customer_name", { length: 255 }).notNull(),

  billDate: date("bill_date").notNull(),

  totalAmount: numeric("total_amount").default("0").notNull(),

  createdBy: integer("created_by")
    .notNull()
    .references(() => users.id),

  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});
