import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  numeric,
  pgEnum,
  date,
} from "drizzle-orm/pg-core";
import { time } from "drizzle-orm/singlestore-core";
import { organizations } from "./organization.schema.js";
import { customers } from "./customers.schema.js";
import { users } from "./users.schema.js";

export const invoiceStatusEnum = pgEnum("invoice_status", [
  "draft",
  "sent",
  "paid",
  "partially_paid",
  "overdue",
  "cancelled",
]);

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),

  orgId: integer("org_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),

  customerId: integer("customer_id")
    .notNull()
    .references(() => customers.id),

  createdBy: integer("created_by")
    .notNull()
    .references(() => users.id),

  invoiceNumber: varchar("invoice_number", {
    length: 255,
  })
    .notNull()
    .unique(),

  userType: varchar("user_type", {
    length: 20,
  }).notNull(),

  invoiceDate: date("invoice_date").notNull(),

  dueDate: date("due_date"),

  status: invoiceStatusEnum("status").default("draft"),

  taxAmmount: numeric("tax_ammount").default("0"),

  discount: numeric("discount").default("0"),

  total: numeric("total").default("0"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});
