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
import { invoices } from "./invoices.schema.js";
import { productServices } from "./productServices.schema.js";

export const invoiceItems = pgTable("invoice_items", {
  id: serial("id").primaryKey(),

  invoiceId: integer("invoice_id")
    .notNull()
    .references(() => invoices.id, {
      onDelete: "cascade",
    }),

  productId: integer("product_id")
    .notNull()
    .references(() => productServices.id),

  quantity: numeric("quantity", { precision: 10, scale: 3 }).notNull(),

  sellingPrice: numeric("selling_price", { precision: 12, scale: 2 }).notNull(),

  gstPercent: numeric("gst_percent", { precision: 5, scale: 2 }).default("0"),

  discount: numeric("discount", { precision: 5, scale: 2 }).default("0"),

  lineTotal: numeric("line_total", { precision: 12, scale: 2 }).notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});
