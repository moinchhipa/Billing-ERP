import {
  pgTable,
  serial,
  integer,
  numeric,
  timestamp,
} from "drizzle-orm/pg-core";
import { quotations } from "./quotations.schema.js";
import { productServices } from "./productServices.schema.js";

export const quotationItems = pgTable("quotation_items", {
  id: serial("id").primaryKey(),

  quotationId: integer("quotation_id")
    .notNull()
    .references(() => quotations.id, { onDelete: "cascade" }),

  productId: integer("product_id")
    .notNull()
    .references(() => productServices.id),

  quantity: numeric("quantity").notNull(),

  sellingPrice: numeric("selling_price").notNull(),

  gstPercent: numeric("gst_percent").default("0"),

  discount: numeric("discount").default("0"),

  lineTotal: numeric("line_total").notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});
