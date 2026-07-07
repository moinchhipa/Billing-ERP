import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
} from "drizzle-orm/pg-core";
import { organizations } from "./organization.schema.js";
import { users } from "./users.schema.js";

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),

  orgId: integer("org_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),

  createdBy: integer("created_by")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),

  name: varchar("name", {
    length: 255,
  }).notNull(),

  companyName: varchar("company_name", {
    length: 255,
  }).notNull(),

  phone: varchar("phone", {
    length: 20,
  }).notNull(),

  email: varchar("email", {
    length: 50,
  }),

  billingAddress: text("billing_address").notNull(),

  gstNumber: varchar("gst_number", {
    length: 50,
  }),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});
