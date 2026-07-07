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
  intersect,
} from "drizzle-orm/pg-core";
import { invoices } from "./invoices.schema.js";

export const paymentMethodEnum = pgEnum("payment_method", [
  "cash",
  "upi",
  "bank_transfer",
  "cheque",
  "credit_card",
  "debit_card",
  "other",
]);

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),

  invoiceId: integer("invoice_id")
    .notNull()
    .references(() => invoices.id, { onDelete: "cascade" }),

  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),

  paymentDate: date("payment_date").notNull(),

  method: paymentMethodEnum("method").default("cash"),

  transactionId: varchar("transaction_id", { length: 12 }),

  cheuqueNumber: integer("cheque_number", { length: 6 }),

  notes: text("notes"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});
