import {
  date,
  integer,
  numeric,
  pgEnum,
  pgTable,
  serial,
  varchar,
  timestamp,
  text,
} from "drizzle-orm/pg-core";
import { invoices } from "./invoices.schema.js";
import { organizations } from "./organization.schema.js";

export const challanStatusEnum = pgEnum("challan_status", [
  "draft",
  "dispatched",
  "delivered",
  "cancelled",
]);

export const challans = pgTable("challans", {
  id: serial("id").primaryKey(),

  orgId: integer("org_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),

  invoiceId: integer("invoice_id").references(() => invoices.id),

  challanNumber: varchar("challan_number", { length: 50 }).notNull().unique(),

  challanDate: date("challan_date").notNull(),

  deliveryAddress: text("delivery_address"),

  status: challanStatusEnum("status").default("draft"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});
