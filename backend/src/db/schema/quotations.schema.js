import { organizations } from "./organization.schema.js";
import { customers } from "./customers.schema.js";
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
} from "drizzle-orm/pg-core";

export const quotationStatusEnum = pgEnum("quotation_status_enum", [
  "draft",
  "sent",
  "paid",
  "partially_paid",
  "overdue",
  "cancelled",
]);

export const quotations = pgTable("quotations", {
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

  quotationNumber: varchar("quotation_number", {
    length: 255,
  }).notNull(),

  userType: varchar("user_type", {
    length: 20,
  }).notNull(),

  quotationDate: date("quotation_date").notNull(),

  validUntil: date("valid_until"),

  status: quotationStatusEnum("status").default("draft"),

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
